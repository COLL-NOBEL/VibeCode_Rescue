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
const omega_core_1 = require("@future-agi/omega-core");
class DebtScoutAgent {
    logger;
    targetRepoPath;
    constructor(logger, targetRepoPath = process.cwd()) {
        this.logger = logger;
        this.targetRepoPath = targetRepoPath;
        (0, omega_core_1.createOmega)({
            agents: [
                (0, omega_core_1.agent)({ id: 'debt-scout', name: 'DebtScout', instructions: 'Discover technical debt and code issues.' })
            ]
        });
    }
    async discoverIssues(completedIssues) {
        this.logger.log('AGENT', 'Debt Scout starting issue discovery...');
        const issues = [];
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
                                severity: item.severity || 'MAJOR',
                                type: item.type || 'CODE_SMELL',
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
        if (issues.length === 0) {
            this.logger.log('INFO', `Scanning local target repository files in ${this.targetRepoPath}...`);
            const demoTargetDir = path.join(this.targetRepoPath, 'demo-target');
            const searchDir = fs.existsSync(demoTargetDir) ? demoTargetDir : this.targetRepoPath;
            const scanFiles = (dir) => {
                const entries = fs.readdirSync(dir, { withFileTypes: true });
                for (const entry of entries) {
                    const fullPath = path.join(dir, entry.name);
                    if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'dist' && entry.name !== 'state' && entry.name !== 'runs') {
                        scanFiles(fullPath);
                    }
                    else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.ts'))) {
                        const content = fs.readFileSync(fullPath, 'utf-8');
                        const relPath = path.relative(this.targetRepoPath, fullPath).replace(/\\/g, '/');
                        if (content.includes('var total = 0;') || content.includes('var ')) {
                            issues.push({
                                id: `local-vars-${entry.name}`,
                                file: relPath,
                                message: 'Use of var instead of let/const or global state smell',
                                severity: 'MAJOR',
                                type: 'CODE_SMELL'
                            });
                        }
                        if (content.includes('password') && !content.includes('bcrypt') && !content.includes('hash')) {
                            issues.push({
                                id: `local-sec-${entry.name}`,
                                file: relPath,
                                message: 'Potential security vulnerability: storing or comparing passwords without hashing',
                                severity: 'CRITICAL',
                                type: 'VULNERABILITY'
                            });
                        }
                        if (content.includes('console.log')) {
                            issues.push({
                                id: `local-log-${entry.name}`,
                                file: relPath,
                                message: 'Console.log statement left in production code',
                                severity: 'MINOR',
                                type: 'CODE_SMELL'
                            });
                        }
                        if (content.includes('a / b') && !content.includes('=== 0')) {
                            issues.push({
                                id: `local-bug-div-${entry.name}`,
                                file: relPath,
                                message: 'Missing division by zero check',
                                severity: 'MAJOR',
                                type: 'BUG'
                            });
                        }
                    }
                }
            };
            scanFiles(searchDir);
        }
        const pendingIssues = issues.filter(i => !completedIssues.includes(i.id));
        this.logger.log('AGENT', `Debt Scout discovered ${pendingIssues.length} pending issues (${completedIssues.length} already completed).`);
        return pendingIssues;
    }
}
exports.DebtScoutAgent = DebtScoutAgent;
