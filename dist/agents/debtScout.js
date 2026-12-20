"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.DebtScoutAgent = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const omega_memory_1 = require("@future-agi/omega-memory");
class DebtScoutAgent {
    logger;
    memoryStore;
    constructor(logger) {
        this.logger = logger;
        this.memoryStore = new omega_memory_1.FileMemoryStore(path.join(process.cwd(), 'state', 'memory.json'));
    }
    async discoverIssues(completedIssues) {
        this.logger.log('AGENT', 'Debt Scout starting issue discovery...');
        let issues = [];
        // Try SonarQube Cloud API if configured in .env
        const sonarToken = process.env.SONAR_TOKEN;
        const projectKey = process.env.SONAR_PROJECT_KEY;
        const sonarOrg = process.env.SONAR_ORG;
        if (sonarToken && projectKey) {
            try {
                this.logger.log('INFO', 'Querying SonarQube Cloud API for open issues...');
                const authHeader = 'Basic ' + Buffer.from(sonarToken + ':').toString('base64');
                const orgParam = sonarOrg ? `&organization=${encodeURIComponent(sonarOrg)}` : '';
                const url = `https://sonarcloud.io/api/issues/search?componentKeys=${encodeURIComponent(projectKey)}&severities=MAJOR,CRITICAL,BLOCKER${orgParam}`;
                const response = await fetch(url, {
                    headers: { 'Authorization': authHeader }
                });
                if (response.ok) {
                    const data = await response.json();
                    if (data && data.issues) {
                        for (const item of data.issues) {
                            issues.push({
                                id: item.key,
                                file: item.component.replace(`${projectKey}:`, ''),
                                message: item.message,
                                severity: item.severity,
                                type: item.type,
                                line: item.line
                            });
                        }
                    }
                }
                else {
                    this.logger.log('WARN', `SonarQube API returned status ${response.status}. Falling back to local scanner.`);
                }
            }
            catch (err) {
                this.logger.log('WARN', 'Failed to connect to SonarQube Cloud API. Falling back to local scanner.', err);
            }
        }
        // Fallback or addition: scan local files in demo-target/
        if (issues.length === 0) {
            this.logger.log('INFO', 'Falling back to scanning local files in demo-target/...');
            const demoTargetDir = path.join(process.cwd(), 'demo-target');
            if (fs.existsSync(demoTargetDir)) {
                const files = fs.readdirSync(demoTargetDir);
                for (const file of files) {
                    if (file.endsWith('.js')) {
                        const filePath = path.join(demoTargetDir, file);
                        const content = fs.readFileSync(filePath, 'utf-8');
                        if (content.includes('var total = 0;') || content.includes('var ')) {
                            issues.push({
                                id: `local-vars-${file}`,
                                file: `demo-target/${file}`,
                                message: 'Use of var instead of let/const / global state smell',
                                severity: 'MAJOR',
                                type: 'CODE_SMELL'
                            });
                        }
                        if (content.includes('plain text passwords') || content.includes('password') && !content.includes('bcrypt')) {
                            issues.push({
                                id: `local-sec-${file}`,
                                file: `demo-target/${file}`,
                                message: 'Potential security vulnerability: storing or comparing passwords without hashing',
                                severity: 'CRITICAL',
                                type: 'VULNERABILITY'
                            });
                        }
                        if (content.includes('console.log')) {
                            issues.push({
                                id: `local-log-${file}`,
                                file: `demo-target/${file}`,
                                message: 'Console.log statement left in production code',
                                severity: 'MINOR',
                                type: 'CODE_SMELL'
                            });
                        }
                        if (content.includes('a / b') && !content.includes('=== 0')) {
                            issues.push({
                                id: `local-bug-div-${file}`,
                                file: `demo-target/${file}`,
                                message: 'Missing division by zero check',
                                severity: 'MAJOR',
                                type: 'BUG'
                            });
                        }
                    }
                }
            }
        }
        const pendingIssues = issues.filter(i => !completedIssues.includes(i.id));
        this.logger.log('AGENT', `Debt Scout discovered ${pendingIssues.length} pending issues (${completedIssues.length} already completed).`);
        return pendingIssues;
    }
}
exports.DebtScoutAgent = DebtScoutAgent;
