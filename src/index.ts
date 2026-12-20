import 'dotenv/config';
import { Logger } from './utils/logger';
import { loadCheckpoint, saveCheckpoint } from './state/checkpoint';
import { DebtScoutAgent } from './agents/debtScout';
import { RefactorEngineerAgent } from './agents/refactorEngineer';
import { RegressionJudgeAgent, ReportEntry } from './agents/regressionJudge';

const logger = new Logger('vibe-crew');

async function runRescueCycle(): Promise<void> {
    logger.log('INFO', '=== Starting Vibe-Code Rescue Crew Cycle ===');

    const checkpoint = loadCheckpoint();
    checkpoint.status = 'running';
    saveCheckpoint(checkpoint);

    const scout = new DebtScoutAgent(logger);
    const engineer = new RefactorEngineerAgent(logger);
    const judge = new RegressionJudgeAgent(logger);

    const issues = await scout.discoverIssues(checkpoint.completedIssues);
    if (issues.length === 0) {
        logger.log('INFO', 'No pending technical debt issues found. Codebase is clean!');
        checkpoint.status = 'completed';
        saveCheckpoint(checkpoint);
        return;
    }

    const reportEntries: ReportEntry[] = [];

    // Process one issue at a time
    for (const issue of issues) {
        checkpoint.currentIssueId = issue.id;
        saveCheckpoint(checkpoint);

        logger.log('INFO', `Processing issue [${issue.id}] in ${issue.file}: ${issue.message}`);

        await engineer.refactorIssue(issue);
        const passed = judge.verifyAndJudge(issue);

        if (passed) {
            checkpoint.completedIssues.push(issue.id);
            reportEntries.push({
                issueId: issue.id,
                file: issue.file,
                message: issue.message,
                status: 'FIXED',
                notes: 'Successfully refactored and passed unit tests.'
            });
        } else {
            // Reverted
            reportEntries.push({
                issueId: issue.id,
                file: issue.file,
                message: issue.message,
                status: 'REVERTED',
                notes: 'Changes caused test failure; reverted automatically.'
            });
        }

        saveCheckpoint(checkpoint);
    }

    checkpoint.currentIssueId = undefined;
    checkpoint.status = 'idle';
    saveCheckpoint(checkpoint);

    judge.generateMorningReport(reportEntries);
    logger.log('INFO', '=== Vibe-Code Rescue Crew Cycle Complete ===');
}

async function main() {
    const args = process.argv.slice(2);
    const isNightShift = args.includes('--night-shift');

    if (isNightShift) {
        logger.log('INFO', 'Starting Vibe-Code Rescue Crew in Night-Shift Scheduled Mode (every 15 minutes)...');
        // Run immediately once
        await runRescueCycle();

        // Schedule every 15 minutes (15 * 60 * 1000 ms)
        const INTERVAL_MS = 15 * 60 * 1000;
        setInterval(async () => {
            try {
                await runRescueCycle();
            } catch (err) {
                logger.log('ERROR', 'Error in scheduled night-shift cycle:', err);
            }
        }, INTERVAL_MS);
    } else {
        logger.log('INFO', 'Running single Vibe-Code Rescue Crew cycle...');
        await runRescueCycle();
    }
}

main().catch(err => {
    logger.log('ERROR', 'Fatal error in Vibe-Code Rescue Crew main process:', err);
    process.exit(1);
});
