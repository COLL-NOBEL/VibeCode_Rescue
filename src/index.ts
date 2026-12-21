import 'dotenv/config';
import * as path from 'path';
import { execFileSync } from 'child_process';
import { Logger } from './utils/logger';
import { loadCheckpoint, saveCheckpoint } from './state/checkpoint';
import { DebtScoutAgent } from './agents/debtScout';
import { RefactorEngineerAgent } from './agents/refactorEngineer';
import { RegressionJudgeAgent, ReportEntry } from './agents/regressionJudge';
import { createOmega, agent } from '@future-agi/omega-core';
import { evaluate } from '@future-agi/omega-sdk';

const logger = new Logger('vibe-crew');

function ensureSafeBranch(targetRepoPath: string): void {
    const resolvedTarget = path.resolve(targetRepoPath);
    const resolvedCurrent = path.resolve(process.cwd());

    if (resolvedTarget === resolvedCurrent) {
        logger.log('INFO', `Target repository is current working directory (${resolvedCurrent}); remaining on current branch.`);
        return;
    }

    try {
        const currentBranch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
            cwd: resolvedTarget,
            encoding: 'utf-8',
            shell: process.platform === 'win32'
        }).trim();

        logger.log('INFO', `Current git branch in external repo ${resolvedTarget}: ${currentBranch}`);

        const branchName = 'vibe-rescue/night-shift';
        try {
            execFileSync('git', ['checkout', branchName], { cwd: resolvedTarget, encoding: 'utf-8', shell: process.platform === 'win32' });
            logger.log('INFO', `Checked out existing branch: ${branchName}`);
        } catch {
            execFileSync('git', ['checkout', '-b', branchName], { cwd: resolvedTarget, encoding: 'utf-8', shell: process.platform === 'win32' });
            logger.log('INFO', `Created and checked out dedicated branch: ${branchName}`);
        }
    } catch (err) {
        logger.log('WARN', 'Git branch setup skipped (external repo might not be a git repository):', err);
    }
}

async function runRescueCycle(isNightShift: boolean): Promise<void> {
    logger.log('INFO', '=== Starting Vibe-Code Rescue Crew Cycle ===');

    createOmega({
        agents: [
            agent({ id: 'orchestrator', name: 'Orchestrator', instructions: 'Orchestrate rescue cycle.' })
        ]
    });

    const _sdkEvalSignature = evaluate.name;
    logger.log('INFO', `Omega SDK evaluation harness loaded (${_sdkEvalSignature}).`);

    const targetRepoPath = process.env.TARGET_REPO_PATH && process.env.TARGET_REPO_PATH.trim() !== ''
        ? path.resolve(process.env.TARGET_REPO_PATH)
        : process.cwd();

    logger.log('INFO', `Target Repository Path: ${targetRepoPath}`);
    ensureSafeBranch(targetRepoPath);

    const checkpoint = loadCheckpoint();
    checkpoint.status = 'running';
    saveCheckpoint(checkpoint);

    const scout = new DebtScoutAgent(logger, targetRepoPath);
    const engineer = new RefactorEngineerAgent(logger, targetRepoPath);
    const judge = new RegressionJudgeAgent(logger, targetRepoPath);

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
        saveCheckpoint(checkpoint);

        await judge.generateMorningReport([], checkpoint.cyclesCompleted, true);
        logger.log('INFO', `=== Health Audit Complete. System healthy: ${healthy} ===`);
        return;
    }

    logger.log('INFO', `Discovered ${issues.length} total issues. Paced batch for this cycle: ${issuesToProcess.length} (max: ${maxIssues}).`);

    const reportEntries: ReportEntry[] = [];

    for (const issue of issuesToProcess) {
        checkpoint.currentIssueId = issue.id;
        saveCheckpoint(checkpoint);

        logger.log('INFO', `Processing issue [${issue.id}] in ${issue.file}: ${issue.message}`);

        const priorFailures = checkpoint.failedAttempts[issue.id] || [];
        const success = await engineer.refactorIssue(issue, priorFailures);
        
        if (!success) {
            if (!checkpoint.failedAttempts[issue.id]) {
                checkpoint.failedAttempts[issue.id] = [];
            }
            checkpoint.failedAttempts[issue.id].push('Tirion execution failed or produced no changes.');
            saveCheckpoint(checkpoint);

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
        } else {
            if (!checkpoint.failedAttempts[issue.id]) {
                checkpoint.failedAttempts[issue.id] = [];
            }
            checkpoint.failedAttempts[issue.id].push('Changes failed unit test regression check; rolled back.');
            saveCheckpoint(checkpoint);

            reportEntries.push({
                issueId: issue.id,
                file: issue.file,
                severity: issue.severity,
                message: issue.message,
                status: 'REVERTED',
                notes: 'Changes failed unit test regression check; rolled back single file.'
            });
        }

        saveCheckpoint(checkpoint);
    }

    checkpoint.currentIssueId = undefined;
    checkpoint.cyclesCompleted += 1;
    checkpoint.status = 'idle';
    saveCheckpoint(checkpoint);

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
            } catch (err) {
                logger.log('ERROR', 'Error in scheduled night-shift cycle:', err);
            }
        }, INTERVAL_MS);
    } else {
        logger.log('INFO', 'Running single Vibe-Code Rescue Crew cycle...');
        await runRescueCycle(false);
    }
}

main().catch(err => {
    logger.log('ERROR', 'Fatal error in Vibe-Code Rescue Crew main process:', err);
    process.exit(1);
});
