import * as path from 'path';
import { execFileSync } from 'child_process';
import { Logger } from '../utils/logger';
import { createOmega, agent } from '@future-agi/omega-core';
import { FileMemoryStore } from '@future-agi/omega-memory';
import { CodeIssue } from './debtScout';

export class RefactorEngineerAgent {
    private logger: Logger;
    private targetRepoPath: string;
    private memoryStore: FileMemoryStore;

    constructor(logger: Logger, targetRepoPath: string = process.cwd()) {
        this.logger = logger;
        this.targetRepoPath = targetRepoPath;
        this.memoryStore = new FileMemoryStore(path.join(process.cwd(), 'state', 'memory.json'));
        createOmega({
            agents: [
                agent({ id: 'refactor-engineer', name: 'RefactorEngineer', instructions: 'Refactor code issues cleanly.' })
            ]
        });
    }

    public async refactorIssue(issue: CodeIssue, priorFailures: string[] = []): Promise<boolean> {
        this.logger.log('AGENT', `Refactor Engineer processing issue ${issue.id} in ${issue.file}: ${issue.message}`);

        let memoryContext = '';
        try {
            const searchResults = await this.memoryStore.search({ text: issue.id, scopes: ['workspace', 'global'] });
            if (searchResults && searchResults.length > 0) {
                const matchedContents = searchResults.map(r => r.record.content);
                memoryContext = `\n[IMPORTANT] Past failed attempts or memory records for this issue: ${JSON.stringify(matchedContents)}. Do not repeat these approaches!`;
            }
        } catch {
            if (priorFailures.length > 0) {
                memoryContext = `\n[IMPORTANT] Past failed attempts for this issue: ${JSON.stringify(priorFailures)}. Do not repeat these approaches!`;
            }
        }

        const prompt = `Fix the following code issue in ${issue.file}: "${issue.message}". Severity: ${issue.severity}. Type: ${issue.type}.${memoryContext} Ensure all unit tests pass and refactor cleanly without breaking existing behavior.`;

        // Sanitize and quote prompt on Windows when shell: true is active per user instructions
        const cliPrompt = process.platform === 'win32'
            ? `"${prompt.replace(/[\r\n]+/g, ' ').replace(/"/g, "'")}"`
            : prompt;

        this.logger.log('INFO', `Invoking standalone headless tirion CLI for issue ${issue.id}...`);

        try {
            const result = execFileSync('tirion', ['--prompt', cliPrompt], { // NOSONAR
                cwd: this.targetRepoPath,
                timeout: 180000,
                encoding: 'utf-8',
                shell: process.platform === 'win32'
            });
            this.logger.log('INFO', `Tirion execution output for ${issue.id}:`, result);
        } catch (err: any) {
            this.logger.log('ERROR', `Tirion execution failed or timed out for issue ${issue.id}:`, err?.message || err);
            try {
                await this.memoryStore.put({
                    scope: 'workspace',
                    content: JSON.stringify({ issueId: issue.id, error: err?.message || String(err), timestamp: new Date().toISOString() }),
                    tags: ['failure', issue.id],
                    importance: 0.8
                });
            } catch (memErr) {
                this.logger.log('WARN', 'Failed to store failure in memory store:', memErr);
            }
            return false;
        }

        try {
            const statusOutput = execFileSync('git', ['status', '--porcelain', '--', issue.file], { // NOSONAR
                cwd: this.targetRepoPath,
                encoding: 'utf-8',
                shell: process.platform === 'win32'
            });
            const hasChanges = statusOutput.trim().length > 0;
            if (!hasChanges) {
                this.logger.log('WARN', `Tirion completed but produced no file changes for issue ${issue.file}`);
                return false;
            }
            this.logger.log('INFO', `Verified code modifications for issue ${issue.id} in ${issue.file} via git status.`);
            return true;
        } catch (gitErr) {
            this.logger.log('ERROR', 'Failed to run git status verification:', gitErr);
            return false;
        }
    }
}
