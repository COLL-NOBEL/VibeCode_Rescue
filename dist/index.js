"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const logger_1 = require("./utils/logger");
const checkpoint_1 = require("./state/checkpoint");
const debtScout_1 = require("./agents/debtScout");
const refactorEngineer_1 = require("./agents/refactorEngineer");
const regressionJudge_1 = require("./agents/regressionJudge");
const logger = new logger_1.Logger('vibe-crew');
async function runRescueCycle() {
    logger.log('INFO', '=== Starting Vibe-Code Rescue Crew Cycle ===');
    const checkpoint = (0, checkpoint_1.loadCheckpoint)();
    checkpoint.status = 'running';
    (0, checkpoint_1.saveCheckpoint)(checkpoint);
    const scout = new debtScout_1.DebtScoutAgent(logger);
    const engineer = new refactorEngineer_1.RefactorEngineerAgent(logger);
    const judge = new regressionJudge_1.RegressionJudgeAgent(logger);
    const issues = await scout.discoverIssues(checkpoint.completedIssues);
    if (issues.length === 0) {
        logger.log('INFO', 'No pending technical debt issues found. Codebase is clean!');
        checkpoint.status = 'completed';
        (0, checkpoint_1.saveCheckpoint)(checkpoint);
        return;
    }
    const reportEntries = [];
    // Process one issue at a time
    for (const issue of issues) {
        checkpoint.currentIssueId = issue.id;
        (0, checkpoint_1.saveCheckpoint)(checkpoint);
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
        }
        else {
            // Reverted
            reportEntries.push({
                issueId: issue.id,
                file: issue.file,
                message: issue.message,
                status: 'REVERTED',
                notes: 'Changes caused test failure; reverted automatically.'
            });
        }
        (0, checkpoint_1.saveCheckpoint)(checkpoint);
    }
    checkpoint.currentIssueId = undefined;
    checkpoint.status = 'idle';
    (0, checkpoint_1.saveCheckpoint)(checkpoint);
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
            }
            catch (err) {
                logger.log('ERROR', 'Error in scheduled night-shift cycle:', err);
            }
        }, INTERVAL_MS);
    }
    else {
        logger.log('INFO', 'Running single Vibe-Code Rescue Crew cycle...');
        await runRescueCycle();
    }
}
main().catch(err => {
    logger.log('ERROR', 'Fatal error in Vibe-Code Rescue Crew main process:', err);
    process.exit(1);
});
