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
exports.RefactorEngineerAgent = void 0;
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
const omega_core_1 = require("@future-agi/omega-core");
const omega_memory_1 = require("@future-agi/omega-memory");
class RefactorEngineerAgent {
    logger;
    targetRepoPath;
    memoryStore;
    constructor(logger, targetRepoPath = process.cwd()) {
        this.logger = logger;
        this.targetRepoPath = targetRepoPath;
        this.memoryStore = new omega_memory_1.FileMemoryStore(path.join(process.cwd(), 'state', 'memory.json'));
        (0, omega_core_1.createOmega)({
            agents: [
                (0, omega_core_1.agent)({ id: 'refactor-engineer', name: 'RefactorEngineer', instructions: 'Refactor code issues cleanly.' })
            ]
        });
    }
    async refactorIssue(issue, priorFailures = []) {
        this.logger.log('AGENT', `Refactor Engineer processing issue ${issue.id} in ${issue.file}: ${issue.message}`);
        let memoryContext = '';
        try {
            const searchResults = await this.memoryStore.search({ text: issue.id, scopes: ['workspace', 'global'] });
            if (searchResults && searchResults.length > 0) {
                const matchedContents = searchResults.map(r => r.record.content);
                memoryContext = `\n[IMPORTANT] Past failed attempts or memory records for this issue: ${JSON.stringify(matchedContents)}. Do not repeat these approaches!`;
            }
        }
        catch {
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
            const result = (0, child_process_1.execFileSync)('tirion', ['--prompt', cliPrompt], {
                cwd: this.targetRepoPath,
                timeout: 180000,
                encoding: 'utf-8',
                shell: process.platform === 'win32'
            });
            this.logger.log('INFO', `Tirion execution output for ${issue.id}:`, result);
        }
        catch (err) {
            this.logger.log('ERROR', `Tirion execution failed or timed out for issue ${issue.id}:`, err?.message || err);
            try {
                await this.memoryStore.put({
                    scope: 'workspace',
                    content: JSON.stringify({ issueId: issue.id, error: err?.message || String(err), timestamp: new Date().toISOString() }),
                    tags: ['failure', issue.id],
                    importance: 0.8
                });
            }
            catch (memErr) {
                this.logger.log('WARN', 'Failed to store failure in memory store:', memErr);
            }
            return false;
        }
        try {
            const statusOutput = (0, child_process_1.execFileSync)('git', ['status', '--porcelain', '--', issue.file], {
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
        }
        catch (gitErr) {
            this.logger.log('ERROR', 'Failed to run git status verification:', gitErr);
            return false;
        }
    }
}
exports.RefactorEngineerAgent = RefactorEngineerAgent;
