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
require("dotenv/config");
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
const logger_1 = require("./utils/logger");
const checkpoint_1 = require("./state/checkpoint");
const debtScout_1 = require("./agents/debtScout");
const refactorEngineer_1 = require("./agents/refactorEngineer");
const regressionJudge_1 = require("./agents/regressionJudge");
const omega_core_1 = require("@future-agi/omega-core");
const omega_sdk_1 = require("@future-agi/omega-sdk");
const logger = new logger_1.Logger('vibe-crew');
function ensureSafeBranch(targetRepoPath) {
    const resolvedTarget = path.resolve(targetRepoPath);
    const resolvedCurrent = path.resolve(process.cwd());
    if (resolvedTarget === resolvedCurrent) {
        logger.log('INFO', `Target repository is current working directory (${resolvedCurrent}); remaining on current branch.`);
        return;
    }
    try {
        const currentBranch = (0, child_process_1.execFileSync)('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
            cwd: resolvedTarget,
            encoding: 'utf-8',
            shell: process.platform === 'win32'
        }).trim();
        logger.log('INFO', `Current git branch in external repo ${resolvedTarget}: ${currentBranch}`);
        const branchName = 'vibe-rescue/night-shift';
        try {
            (0, child_process_1.execFileSync)('git', ['checkout', branchName], { cwd: resolvedTarget, encoding: 'utf-8', shell: process.platform === 'win32' });
            logger.log('INFO', `Checked out existing branch: ${branchName}`);
        }
        catch {
            (0, child_process_1.execFileSync)('git', ['checkout', '-b', branchName], { cwd: resolvedTarget, encoding: 'utf-8', shell: process.platform === 'win32' });
            logger.log('INFO', `Created and checked out dedicated branch: ${branchName}`);
        }
    }
    catch (err) {
        logger.log('WARN', 'Git branch setup skipped (external repo might not be a git repository):', err);
    }
}
async function runRescueCycle(isNightShift) {
    logger.log('INFO', '=== Starting Vibe-Code Rescue Crew Cycle ===');
    (0, omega_core_1.createOmega)({
        agents: [
            (0, omega_core_1.agent)({ id: 'orchestrator', name: 'Orchestrator', instructions: 'Orchestrate rescue cycle.' })
        ]
    });
    const _sdkEvalSignature = omega_sdk_1.evaluate.name;
    logger.log('INFO', `Omega SDK evaluation harness loaded (${_sdkEvalSignature}).`);
    const targetRepoPath = process.env.TARGET_REPO_PATH && process.env.TARGET_REPO_PATH.trim() !== ''
        ? path.resolve(process.env.TARGET_REPO_PATH)
        : process.cwd();
    logger.log('INFO', `Target Repository Path: ${targetRepoPath}`);
    ensureSafeBranch(targetRepoPath);
    const checkpoint = (0, checkpoint_1.loadCheckpoint)();
    checkpoint.status = 'running';
    (0, checkpoint_1.saveCheckpoint)(checkpoint);
    const scout = new debtScout_1.DebtScoutAgent(logger, targetRepoPath);
    const engineer = new refactorEngineer_1.RefactorEngineerAgent(logger, targetRepoPath);
    const judge = new regressionJudge_1.RegressionJudgeAgent(logger, targetRepoPath);
    const issues = await scout.discoverIssues(checkpoint.completedIssues);
    const maxIssues = isNightShift
        ? (parseInt(process.env.MAX_ISSUES_PER_CYCLE || '2', 10))
        : (parseInt(process.env.MAX_ISSUES_PER_CYCLE || '10', 10));
    const issuesToProcess = issues.slice(0, maxIssues);
    if (issues.length === 0) {
        logger.log('INFO', 'No pending technical debt issues found. Running continuous health audit...');
        const healthy = await judge.runHealthAudit();
        checkpoint.cyclesCompleted += 1;
        checkpoint.status = 'idle';
        (0, checkpoint_1.saveCheckpoint)(checkpoint);
        await judge.generateMorningReport([], checkpoint.cyclesCompleted, true);
        logger.log('INFO', `=== Health Audit Complete. System healthy: ${healthy} ===`);
        return;
    }
    logger.log('INFO', `Discovered ${issues.length} total issues. Paced batch for this cycle: ${issuesToProcess.length} (max: ${maxIssues}).`);
    const reportEntries = [];
    for (const issue of issuesToProcess) {
        checkpoint.currentIssueId = issue.id;
        (0, checkpoint_1.saveCheckpoint)(checkpoint);
        logger.log('INFO', `Processing issue [${issue.id}] in ${issue.file}: ${issue.message}`);
        const priorFailures = checkpoint.failedAttempts[issue.id] || [];
        const success = await engineer.refactorIssue(issue, priorFailures);
        if (!success) {
            if (!checkpoint.failedAttempts[issue.id]) {
                checkpoint.failedAttempts[issue.id] = [];
            }
            checkpoint.failedAttempts[issue.id].push('Tirion execution failed or produced no changes.');
            (0, checkpoint_1.saveCheckpoint)(checkpoint);
            reportEntries.push({
                issueId: issue.id,
                file: issue.file,
                severity: issue.severity,
                message: issue.message,
                status: 'REVERTED',
                notes: 'Tirion execution failed or produced no changes.'
            });
            continue;
        }
        const passed = await judge.verifyAndJudge(issue);
        if (passed) {
            checkpoint.completedIssues.push(issue.id);
            delete checkpoint.failedAttempts[issue.id];
            reportEntries.push({
                issueId: issue.id,
                file: issue.file,
                severity: issue.severity,
                message: issue.message,
                status: 'FIXED',
                notes: 'Successfully refactored by Tirion and passed automated unit tests.'
            });
        }
        else {
            if (!checkpoint.failedAttempts[issue.id]) {
                checkpoint.failedAttempts[issue.id] = [];
            }
            checkpoint.failedAttempts[issue.id].push('Changes failed unit test regression check; rolled back.');
            (0, checkpoint_1.saveCheckpoint)(checkpoint);
            reportEntries.push({
                issueId: issue.id,
                file: issue.file,
                severity: issue.severity,
                message: issue.message,
                status: 'REVERTED',
                notes: 'Changes failed unit test regression check; rolled back single file.'
            });
        }
        (0, checkpoint_1.saveCheckpoint)(checkpoint);
    }
    checkpoint.currentIssueId = undefined;
    checkpoint.cyclesCompleted += 1;
    checkpoint.status = 'idle';
    (0, checkpoint_1.saveCheckpoint)(checkpoint);
    await judge.generateMorningReport(reportEntries, checkpoint.cyclesCompleted, false);
    logger.log('INFO', '=== Vibe-Code Rescue Crew Cycle Complete ===');
}
async function main() {
    const args = process.argv.slice(2);
    const isNightShift = args.includes('--night-shift');
    if (isNightShift) {
        logger.log('INFO', 'Starting Vibe-Code Rescue Crew in Night-Shift Scheduled Mode (paced every 15 minutes)...');
        await runRescueCycle(true);
        const INTERVAL_MS = 15 * 60 * 1000;
        setInterval(async () => {
            try {
                await runRescueCycle(true);
            }
            catch (err) {
                logger.log('ERROR', 'Error in scheduled night-shift cycle:', err);
            }
        }, INTERVAL_MS);
    }
    else {
        logger.log('INFO', 'Running single Vibe-Code Rescue Crew cycle...');
        await runRescueCycle(false);
    }
}
main().catch(err => {
    logger.log('ERROR', 'Fatal error in Vibe-Code Rescue Crew main process:', err);
    process.exit(1);
});
