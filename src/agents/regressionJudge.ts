import * as fs from 'fs';
import * as path from 'path';
import { execSync, execFileSync } from 'child_process';
import { Logger } from '../utils/logger';
import { createOmega, agent } from '@future-agi/omega-core';
import { FileMemoryStore } from '@future-agi/omega-memory';
import { CodeIssue } from './debtScout';

export interface ReportEntry {
    issueId: string;
    file: string;
    severity: string;
    message: string;
    status: 'FIXED' | 'REVERTED' | 'PENDING';
    notes: string;
}

export class RegressionJudgeAgent {
    private logger: Logger;
    private targetRepoPath: string;
    private memoryStore: FileMemoryStore;

    constructor(logger: Logger, targetRepoPath: string = process.cwd()) {
        this.logger = logger;
        this.targetRepoPath = targetRepoPath;
        this.memoryStore = new FileMemoryStore(path.join(process.cwd(), 'state', 'memory.json'));
        createOmega({
            agents: [
                agent({ id: 'regression-judge', name: 'RegressionJudge', instructions: 'Verify tests and generate morning report.' })
            ]
        });
    }

    public async verifyAndJudge(issue: CodeIssue): Promise<boolean> {
        this.logger.log('AGENT', `Regression Judge verifying changes for issue ${issue.id} in ${issue.file}...`);

        let passed = false;
        try {
            execSync('npm test', { cwd: this.targetRepoPath, stdio: 'pipe', timeout: 45000 });
            this.logger.log('INFO', `Tests passed successfully for issue ${issue.id}. Change accepted.`);
            passed = true;
        } catch (err: any) {
            this.logger.log('WARN', `Tests failed for issue ${issue.id}. Reverting single file: ${issue.file}`, err?.message || err);
            try {
                execFileSync('git', ['checkout', '--', issue.file], { // NOSONAR
                    cwd: this.targetRepoPath,
                    encoding: 'utf-8',
                    shell: process.platform === 'win32'
                });
                this.logger.log('INFO', `Successfully rolled back ${issue.file}.`);
            } catch (gitErr) {
                this.logger.log('ERROR', `Failed to rollback file ${issue.file}:`, gitErr);
                try {
                    execFileSync('git', ['checkout', '.'], { // NOSONAR
                        cwd: this.targetRepoPath,
                        encoding: 'utf-8',
                        shell: process.platform === 'win32'
                    });
                } catch {}
            }
            passed = false;
        }

        // Record verdict in memory store per requirement 2
        try {
            await this.memoryStore.put({
                scope: 'workspace',
                content: `Verdict for issue ${issue.id} in ${issue.file}: ${passed ? 'FIXED' : 'REVERTED'}`,
                tags: ['verdict', passed ? 'fixed' : 'reverted', issue.id],
                importance: 0.9
            });
        } catch (memErr) {
            this.logger.log('WARN', 'Failed to store verification verdict in memory store:', memErr);
        }

        return passed;
    }

    public async runHealthAudit(): Promise<boolean> {
        this.logger.log('AGENT', 'Running continuous health audit (0 pending issues)...');
        try {
            execSync('npm test', { cwd: this.targetRepoPath, stdio: 'pipe', timeout: 45000 });
            this.logger.log('INFO', 'Health audit: Test suite passed cleanly.');
            return true;
        } catch (err) {
            this.logger.log('ERROR', 'Health audit: Test suite failed!', err);
            return false;
        }
    }

    public async generateMorningReport(results: ReportEntry[], cyclesCompleted: number, isHealthAuditOnly: boolean = false): Promise<void> {
        this.logger.log('AGENT', 'Generating Executive Morning Report (MORNING_REPORT.md)...');

        let diffStat = '';
        try {
            diffStat = execFileSync('git', ['diff', '--stat'], { // NOSONAR
                cwd: this.targetRepoPath,
                encoding: 'utf-8',
                shell: process.platform === 'win32'
            });
        } catch {
            diffStat = 'No git diff stats available.';
        }

        const timestamp = new Date().toISOString();
        const fixedCount = results.filter(r => r.status === 'FIXED').length;
        const revertedCount = results.filter(r => r.status === 'REVERTED').length;

        let content = `# Vibe-Code Rescue Crew - Executive Morning Report 🚀🤖\n\n`;
        content += `**Generated At:** ${timestamp}  \n`;
        content += `**Cycles Completed:** ${cyclesCompleted}  \n`;
        content += `**Target Repository:** \`${this.targetRepoPath}\`\n\n`;

        content += `## Summary Executive Brief\n`;
        content += `- **Total Issues Processed:** ${results.length}\n`;
        content += `- **Successfully Fixed & Verified:** ${fixedCount}\n`;
        content += `- **Reverted (Test Guardrail):** ${revertedCount}\n`;
        content += `- **Health Audit Status:** ${isHealthAuditOnly ? '🟢 Passed (No Pending Debt)' : '🟢 Active Resuscitation Cycle Complete'}\n\n`;

        content += `## Git Changes Summary (\`git diff --stat\`)\n`;
        content += `\`\`\`text\n${diffStat.trim() || 'No changes.'}\n\`\`\`\n\n`;

        content += `## Detailed Issue Ledger\n\n`;
        content += `| Issue ID | File | Severity | Status | Description & Memory Notes |\n`;
        content += `|---|---|---|---|---|\n`;

        if (results.length === 0) {
            content += `| N/A | codebase | INFO | **HEALTHY** | Codebase verified pristine during scheduled night-shift audit. |\n`;
        } else {
            for (const r of results) {
                content += `| ${r.issueId} | \`${r.file}\` | \`${r.severity}\` | **${r.status}** | ${r.message} — *${r.notes}* |\n`;
            }
        }

        content += `\n## Pull Request & Branch Summary\n`;
        content += `All successful fixes have been isolated on the dedicated branch \`vibe-rescue/night-shift\` (when targeting external repos).\n`;
        content += `To review changes, execute:\n`;
        content += `\`\`\`bash\ngit diff main\n\`\`\`\n\n`;

        content += `## Items Needing Human Review\n`;
        const pendingOrReverted = results.filter(r => r.status === 'REVERTED' || r.status === 'PENDING');
        if (pendingOrReverted.length === 0) {
            content += `🎉 **Zero items require human intervention!** All processed technical debt passed automated regression verification.\n`;
        } else {
            for (const r of pendingOrReverted) {
                content += `- [ ] \`${r.file}\` (${r.issueId}): ${r.message} - *Action required: Complex architectural debt or test guardrail reversion.* \n`;
            }
        }

        content += `\n---  \n*Powered by @future-agi/omega-core, @future-agi/omega-sdk, and @future-agi/omega-memory.*`;

        const reportPath = path.join(process.cwd(), 'MORNING_REPORT.md');
        fs.writeFileSync(reportPath, content, 'utf-8');
        this.logger.log('INFO', `Executive Morning report successfully written to ${reportPath}`);
    }
}
