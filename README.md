# Vibe-Code Rescue Crew 🚀🤖

An autonomous, crash-safe multi-agent code rescue system built with **TypeScript**, **@future-agi/omega-core**, **@future-agi/omega-sdk**, and **@future-agi/omega-memory**.

## Architecture & Collaborating Agents

1. **Debt Scout (`DebtScoutAgent`)**: Queries the SonarQube Cloud API (`SONAR_TOKEN`, `SONAR_PROJECT_KEY`, `SONAR_ORG`) for open bugs, vulnerabilities, and code smells, with a robust local fallback scanning `demo-target/`.
2. **Refactor Engineer (`RefactorEngineerAgent`)**: Processes one technical debt issue at a time, performing clean refactoring without breaking existing behavior.
3. **Regression Judge (`RegressionJudgeAgent`)**: Runs the test suite (`npm test`), automatically reverts changes if tests fail, and compiles a comprehensive **`MORNING_REPORT.md`**.

---

## Setup Instructions

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Configure Environment:**
   Copy `.env.example` to `.env` and fill in your SonarQube credentials (optional; local `demo-target/` scanning runs out-of-the-box without SonarQube credentials):
   ```bash
   cp .env.example .env
   ```

---

## Running the Rescue Crew

- **Single Immediate Cycle (Testing):**
  ```bash
  npm start
  ```

- **Night-Shift Scheduled Loop (Every 15 minutes):**
  ```bash
  npm run night-shift
  ```

- **Run Unit Tests:**
  ```bash
  npm test
  ```

---

## Crash-Safe Checkpoint & Resilience Test ("Pull-the-Plug" Test)

1. Start a rescue run:
   ```bash
   npm start
   ```
2. While processing issues, press `Ctrl+C` or terminate the process mid-job.
3. Inspect `state/checkpoint.json` to verify completed issue IDs and state.
4. Restart the process:
   ```bash
   npm start
   ```
5. Observe that it resumes precisely from the next unfinished issue without re-processing completed work.

---

## Logs & Reports
- **Run Logs:** Detailed timestamped logs are saved in `runs/`.
- **Morning Report:** Summary of fixed and reverted items is generated at `MORNING_REPORT.md`.
