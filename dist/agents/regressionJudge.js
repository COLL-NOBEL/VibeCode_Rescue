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
exports.RegressionJudgeAgent = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
const omega_memory_1 = require("@future-agi/omega-memory");
class RegressionJudgeAgent {
    logger;
    memoryStore;
    constructor(logger) {
        this.logger = logger;
        this.memoryStore = new omega_memory_1.FileMemoryStore(path.join(process.cwd(), 'state', 'memory.json'));
    }
    verifyAndJudge(issue) {
        this.logger.log('AGENT', `Regression Judge verifying changes for issue ${issue.id}...`);
        try {
            (0, child_process_1.execSync)('npm test', { stdio: 'pipe', timeout: 30000 });
            this.logger.log('INFO', `Tests passed successfully for issue ${issue.id}. Change accepted.`);
            return true;
        }
        catch (err) {
            this.logger.log('WARN', `Tests failed for issue ${issue.id}. Reverting changes via git checkout...`, err);
            try {
                (0, child_process_1.execSync)('git checkout .', { stdio: 'inherit' });
                this.logger.log('INFO', 'Successfully reverted working tree changes.');
            }
            catch (gitErr) {
                this.logger.log('ERROR', 'Failed to git checkout working tree:', gitErr);
            }
            return false;
        }
    }
    generateMorningReport(results) {
        this.logger.log('AGENT', 'Generating Morning Report (MORNING_REPORT.md)...');
        const timestamp = new Date().toISOString();
        let fixedCount = results.filter(r => r.status === 'FIXED').length;
        let revertedCount = results.filter(r => r.status === 'REVERTED').length;
        let content = `# Vibe-Code Rescue Crew - Morning Report\n\n`;
        content += `**Generated At:** ${timestamp}\n\n`;
        content += `## Summary\n`;
        content += `- **Total Issues Processed:** ${results.length}\n`;
        content += `- **Successfully Fixed:** ${fixedCount}\n`;
        content += `- **Reverted (Test Failures):** ${revertedCount}\n\n`;
        content += `## Issue Details\n\n`;
        content += `| Issue ID | File | Status | Description / Notes |\n`;
        content += `|---|---|---|---|\n`;
        for (const r of results) {
            content += `| ${r.issueId} | \`${r.file}\` | **${r.status}** | ${r.message} (${r.notes}) |\n`;
        }
        content += `\n## Items Needing Human Review\n`;
        const pendingOrReverted = results.filter(r => r.status === 'REVERTED' || r.status === 'PENDING');
        if (pendingOrReverted.length === 0) {
            content += `No items require manual human intervention. All processed code is fully passing unit tests!\n`;
        }
        else {
            for (const r of pendingOrReverted) {
                content += `- [ ] \`${r.file}\` (${r.issueId}): ${r.message} - *Action required: Review failure or complex architectural debt.*\n`;
            }
        }
        content += `\n---  \n*Powered by @future-agi/omega-core, @future-agi/omega-sdk, and @future-agi/omega-memory.*`;
        const reportPath = path.join(process.cwd(), 'MORNING_REPORT.md');
        fs.writeFileSync(reportPath, content, 'utf-8');
        this.logger.log('INFO', `Morning report successfully written to ${reportPath}`);
    }
}
exports.RegressionJudgeAgent = RegressionJudgeAgent;
