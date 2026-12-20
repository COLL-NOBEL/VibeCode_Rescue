import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { Logger } from '../utils/logger';
import { createOmega, agent } from '@future-agi/omega-core';
import { CodeIssue } from './debtScout';
import { FileMemoryStore } from '@future-agi/omega-memory';

export interface ReportEntry {
    issueId: string;
    file: string;
    message: string;
    status: 'FIXED' | 'REVERTED' | 'PENDING';
    notes: string;
}

export class RegressionJudgeAgent {
    private logger: Logger;
    private memoryStore: FileMemoryStore;

    constructor(logger: Logger) {
        this.logger = logger;
        this.memoryStore = new FileMemoryStore(path.join(process.cwd(), 'state', 'memory.json'));
    }

    public verifyAndJudge(issue: CodeIssue): boolean {
        this.logger.log('AGENT', `Regression Judge verifying changes for issue ${issue.id}...`);

        try {
            execSync('npm test', { stdio: 'pipe', timeout: 30000 });
            this.logger.log('INFO', `Tests passed successfully for issue ${issue.id}. Change accepted.`);
            return true;
        } catch (err) {
            this.logger.log('WARN', `Tests failed for issue ${issue.id}. Reverting changes via git checkout...`, err);
            try {
                execSync('git checkout .', { stdio: 'inherit' });
                this.logger.log('INFO', 'Successfully reverted working tree changes.');
            } catch (gitErr) {
                this.logger.log('ERROR', 'Failed to git checkout working tree:', gitErr);
            }
            return false;
        }
    }

    public generateMorningReport(results: ReportEntry[]): void {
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
        } else {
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
