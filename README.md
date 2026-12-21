# Vibe-Code Rescue Crew 🚀🤖

An autonomous, crash-safe multi-agent code rescue system built with **TypeScript**, **@future-agi/omega-core**, **@future-agi/omega-sdk**, and **@future-agi/omega-memory**.

## Architecture & Collaborating Agents

1. **Debt Scout (`DebtScoutAgent`)**: Queries the SonarQube Cloud API (`SONAR_TOKEN`, `SONAR_PROJECT_KEY`, `SONAR_ORG`) for open bugs, vulnerabilities, and code smells, with a robust local fallback scanning `TARGET_REPO_PATH`.
2. **Refactor Engineer (`RefactorEngineerAgent`)**: Processes technical debt issues one at a time using standalone headless `tirion` execution with memory-informed retry context.
3. **Regression Judge (`RegressionJudgeAgent`)**: Runs the test suite (`npm test`), performs atomic single-file rollbacks on test failure, records verdicts in Omega memory, and compiles the executive **`MORNING_REPORT.md`**.

---

## Setup Instructions

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Build TypeScript Project:**
   ```bash
   npm run build
   ```

3. **Configure Environment:**
   Copy `.env.example` to `.env` and configure optional variables:
   - `TARGET_REPO_PATH`: Path to external repository (defaults to current working directory / `demo-target/`).
   - `MAX_ISSUES_PER_CYCLE`: Maximum issues to process per cycle (default: `2` in night-shift mode, `10` in single-run mode).
   - SonarQube credentials (`SONAR_TOKEN`, `SONAR_PROJECT_KEY`, `SONAR_ORG`).

---

## Running the Rescue Crew

- **Single Immediate Cycle (Testing):**
  ```bash
  npm start
  ```

- **Night-Shift Scheduled Loop (Every 15 minutes, paced):**
  ```bash
  npm run night-shift
  ```

- **Run Unit Tests:**
  ```bash
  npm test
  ```

---

## Multi-Project Support & Safe Git Branching

- When `TARGET_REPO_PATH` points to an **external repository**, the rescue crew automatically checks out or creates a dedicated isolated branch (`vibe-rescue/night-shift`) before making any edits, protecting `main`.
- When targeting the local workspace (`TARGET_REPO_PATH` empty or current dir), it operates directly on the current branch for seamless hackathon self-demos.

---

## Crash-Safe Checkpoint & Resilience ("Pull-the-Plug" Test)

1. Start a rescue run:
   ```bash
   npm start
   ```
2. Interrupt the process mid-job (`Ctrl+C`).
3. Inspect `state/checkpoint.json` and `state/memory.json` to verify state and failure memory.
4. Restart:
   ```bash
   npm start
   ```
5. Observe that it resumes precisely from the next unfinished issue without re-processing completed work.

---

## Logs & Reports
- **Run Logs:** Detailed timestamped logs in `runs/`.
- **Morning Report:** Executive briefing in `MORNING_REPORT.md` featuring `git diff --stat`, SonarQube issue severities, and memory-informed retry notes.
