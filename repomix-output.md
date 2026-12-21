This file is a merged representation of the entire codebase, combined into a single document by Repomix.

# File Summary

## Purpose
This file contains a packed representation of the entire repository's contents.
It is designed to be easily consumable by AI systems for analysis, code review,
or other automated processes.

## File Format
The content is organized as follows:
1. This summary section
2. Repository information
3. Directory structure
4. Repository files (if enabled)
5. Multiple file entries, each consisting of:
  a. A header with the file path (## File: path/to/file)
  b. The full contents of the file in a code block

## Usage Guidelines
- This file should be treated as read-only. Any changes should be made to the
  original repository files, not this packed version.
- When processing this file, use the file path to distinguish
  between different files in the repository.
- Be aware that this file may contain sensitive information. Handle it with
  the same level of security as you would the original repository.

## Notes
- Some files may have been excluded based on .gitignore rules and Repomix's configuration
- Binary files are not included in this packed representation. Please refer to the Repository Structure section for a complete list of file paths, including binary files
- Files matching patterns in .gitignore are excluded
- Files matching default ignore patterns are excluded
- Files are sorted by Git change count (files with more changes are at the bottom)

# Directory Structure
````
demo-target/
  calculator.js
  calculator.test.js
  orderProcessor.js
  orderProcessor.test.js
  userManager.js
  userManager.test.js
src/
  agents/
    debtScout.ts
    refactorEngineer.ts
    regressionJudge.ts
  state/
    checkpoint.ts
  utils/
    logger.ts
  index.ts
.env.example
.gitignore
LICENSE
MORNING_REPORT.md
package.json
README.md
tsconfig.json
````

# Files

## File: demo-target/calculator.test.js
````javascript
// demo-target/calculator.test.js
const { add, subtract, divide, multiply, calculateDiscount } = require('./calculator');

test('adds 1 + 2 to equal 3', () => {
    expect(add(1, 2)).toBe(3);
});

test('subtracts 5 - 2 to equal 3', () => {
    expect(subtract(5, 2)).toBe(3);
});

test('multiplies 3 * 4 to equal 12', () => {
    expect(multiply(3, 4)).toBe(12);
});

test('calculates discount correctly', () => {
    expect(calculateDiscount(100, 20)).toBe(80);
});

test('handles division', () => {
    expect(divide(10, 2)).toBe(5);
});
````

## File: demo-target/orderProcessor.test.js
````javascript
// demo-target/orderProcessor.test.js
const { processOrder, processRefund } = require('./orderProcessor');

test('processes valid order', () => {
    const orderStr = JSON.stringify({
        id: 'ORD-101',
        items: [
            { price: 100, quantity: 2 },
            { price: 50, quantity: 4 }
        ]
    });
    const res = processOrder(orderStr);
    expect(res.success).toBe(true);
    expect(res.orderId).toBe('ORD-101');
    expect(res.totalAmount).toBeGreaterThan(0);
});

test('handles invalid order json', () => {
    const res = processOrder('bad-json');
    expect(res.success).toBe(false);
});

test('processes refund', () => {
    expect(processRefund('ORD-101', 50)).toBe(true);
});
````

## File: demo-target/userManager.test.js
````javascript
// demo-target/userManager.test.js
const { registerUser, findUser, authenticate, getAllUsers } = require('./userManager');

test('registers and authenticates user', () => {
    registerUser('alice', 'alice@example.com', 'secret123');
    expect(authenticate('alice', 'secret123')).toBe(true);
    expect(authenticate('alice', 'wrong')).toBe(false);
});

test('finds registered user', () => {
    registerUser('bob', 'bob@example.com', 'pass456');
    const u = findUser('bob');
    expect(u).not.toBeNull();
    expect(u.email).toBe('bob@example.com');
});
````

## File: src/utils/logger.ts
````typescript
import * as fs from 'fs';
import * as path from 'path';

const RUNS_DIR = path.join(process.cwd(), 'runs');

export class Logger {
    private logFile: string;

    constructor(runName: string = 'run') {
        if (!fs.existsSync(RUNS_DIR)) {
            fs.mkdirSync(RUNS_DIR, { recursive: true });
        }
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        this.logFile = path.join(RUNS_DIR, `${runName}-${timestamp}.log`);
    }

    public log(level: 'INFO' | 'WARN' | 'ERROR' | 'AGENT', message: string, meta?: any): void {
        const timestamp = new Date().toISOString();
        const metaStr = meta ? ` | ${JSON.stringify(meta)}` : '';
        const logLine = `[${timestamp}] [${level}] ${message}${metaStr}\n`;
        
        console.log(`[${level}] ${message}`);
        try {
            fs.appendFileSync(this.logFile, logLine, 'utf-8');
        } catch (err) {
            console.error('Failed to write to log file:', err);
        }
    }

    public getLogFilePath(): string {
        return this.logFile;
    }
}
````

## File: LICENSE
````
Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
````

## File: MORNING_REPORT.md
````markdown
# Vibe-Code Rescue Crew - Morning Report

**Generated At:** 2026-12-20T16:15:58.618Z

## Summary
- **Total Issues Processed:** 6
- **Successfully Fixed:** 6
- **Reverted (Test Failures):** 0

## Issue Details

| Issue ID | File | Status | Description / Notes |
|---|---|---|---|
| local-vars-calculator.js | `demo-target/calculator.js` | **FIXED** | Use of var instead of let/const / global state smell (Successfully refactored and passed unit tests.) |
| local-bug-div-calculator.js | `demo-target/calculator.js` | **FIXED** | Missing division by zero check (Successfully refactored and passed unit tests.) |
| local-vars-orderProcessor.js | `demo-target/orderProcessor.js` | **FIXED** | Use of var instead of let/const / global state smell (Successfully refactored and passed unit tests.) |
| local-log-orderProcessor.js | `demo-target/orderProcessor.js` | **FIXED** | Console.log statement left in production code (Successfully refactored and passed unit tests.) |
| local-vars-userManager.js | `demo-target/userManager.js` | **FIXED** | Use of var instead of let/const / global state smell (Successfully refactored and passed unit tests.) |
| local-sec-userManager.js | `demo-target/userManager.js` | **FIXED** | Potential security vulnerability: storing or comparing passwords without hashing (Successfully refactored and passed unit tests.) |

## Items Needing Human Review
No items require manual human intervention. All processed code is fully passing unit tests!

---  
*Powered by @future-agi/omega-core, @future-agi/omega-sdk, and @future-agi/omega-memory.*
````

## File: package.json
````json
{
  "name": "vibecode_rescue_crew",
  "version": "1.0.0",
  "description": "Vibe-Code Rescue Crew using @future-agi/omega-* agents",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "start": "ts-node src/index.ts",
    "night-shift": "ts-node src/index.ts --night-shift",
    "test": "jest demo-target"
  },
  "repository": {
    "type": "git",
    "url": "git+https://github.com/COLL-NOBEL/VibeCode_Rescue.git"
  },
  "keywords": [
    "omega",
    "agents",
    "sonarqube",
    "refactoring",
    "night-shift"
  ],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "@future-agi/omega-core": "^1.8.3",
    "@future-agi/omega-memory": "^1.8.3",
    "@future-agi/omega-sdk": "^1.8.3",
    "dotenv": "^16.4.5"
  },
  "devDependencies": {
    "@types/node": "^20.11.0",
    "jest": "^29.7.0",
    "ts-node": "^10.9.2",
    "typescript": "^5.3.3"
  }
}
````

## File: demo-target/calculator.js
````javascript
// demo-target/calculator.js
var total = 0;

function add(a, b) {
    total = a + b;
    return total;
}

function subtract(a, b) {
    return a - b;
}

function divide(a, b) {
    return a / b;
}

function multiply(a, b) {
    if (typeof a !== 'number' || typeof b !== 'number') {
        return 0;
    }
    return a * b;
}

function calculateDiscount(price, percent) {
    if (typeof price !== 'number' || typeof percent !== 'number') {
        return 0;
    }
    var discount = price * (percent / 100);
    return price - discount;
}

module.exports = { add, subtract, divide, multiply, calculateDiscount };
````

## File: demo-target/orderProcessor.js
````javascript
// demo-target/orderProcessor.js
function processOrder(orderData) {
    if (!orderData) {
        return { success: false, error: 'No data' };
    }

    var parsed;
    try {
        parsed = JSON.parse(orderData);
    } catch (e) {
        console.log("Error parsing order", e);
        return { success: false, error: 'Invalid JSON' };
    }

    var total = 0;
    for (var i = 0; i < parsed.items.length; i++) {
        var item = parsed.items[i];
        total += item.price * item.quantity;
    }

    var tax = total * 0.15;
    var finalAmount = total + tax;

    if (finalAmount > 1000) {
        finalAmount = finalAmount * 0.9;
    }

    return {
        success: true,
        orderId: parsed.id || 'UNKNOWN',
        totalAmount: finalAmount
    };
}

function processRefund(orderId, amount) {
    if (!orderId) {
        return false;
    }
    console.log("Processing refund for order " + orderId + " amount " + amount);
    return true;
}

module.exports = { processOrder, processRefund };
````

## File: demo-target/userManager.js
````javascript
// demo-target/userManager.js
var users = [];

function registerUser(username, email, password) {
    if (!username || !email) {
        throw new Error("Username and email required");
    }
    users.push({ username, email, password, active: true });
    return true;
}

function findUser(username) {
    for (var i = 0; i < users.length; i++) {
        if (users[i].username == username) {
            return users[i];
        }
    }
    return null;
}

function authenticate(username, password) {
    var user = findUser(username);
    if (user) {
        if (user.password == password) {
            return true;
        }
    }
    return false;
}

function getAllUsers() {
    return users;
}

module.exports = { registerUser, findUser, authenticate, getAllUsers };
````

## File: src/agents/debtScout.ts
````typescript
import * as fs from 'fs';
import * as path from 'path';
import { Logger } from '../utils/logger';
import { createOmega, agent } from '@future-agi/omega-core';

export interface CodeIssue {
    id: string;
    file: string;
    message: string;
    severity: 'INFO' | 'MINOR' | 'MAJOR' | 'CRITICAL' | 'BLOCKER';
    type: 'BUG' | 'VULNERABILITY' | 'CODE_SMELL';
    line?: number;
}

export class DebtScoutAgent {
    private logger: Logger;
    private targetRepoPath: string;

    constructor(logger: Logger, targetRepoPath: string = process.cwd()) {
        this.logger = logger;
        this.targetRepoPath = targetRepoPath;
        createOmega({
            agents: [
                agent({ id: 'debt-scout', name: 'DebtScout', instructions: 'Discover technical debt and code issues.' })
            ]
        });
    }

    public async discoverIssues(completedIssues: string[]): Promise<CodeIssue[]> {
        this.logger.log('AGENT', 'Debt Scout starting issue discovery...');
        
        const issues: CodeIssue[] = [];
        const sonarToken = process.env.SONAR_TOKEN;
        const projectKey = process.env.SONAR_PROJECT_KEY;
        const sonarOrg = process.env.SONAR_ORG;

        if (sonarToken && projectKey) {
            try {
                this.logger.log('INFO', 'Querying SonarQube Cloud API for open issues...');
                const authHeader = 'Basic ' + Buffer.from(sonarToken + ':').toString('base64');
                const orgParam = sonarOrg ? `&organization=${encodeURIComponent(sonarOrg)}` : '';
                const url = `https://sonarcloud.io/api/issues/search?componentKeys=${encodeURIComponent(projectKey)}&severities=MAJOR,CRITICAL,BLOCKER${orgParam}`;
                
                const response = await fetch(url, {
                    headers: { 'Authorization': authHeader }
                });

                if (response.ok) {
                    const data: any = await response.json();
                    if (data && data.issues) {
                        for (const item of data.issues) {
                            issues.push({
                                id: item.key,
                                file: item.component.replace(`${projectKey}:`, ''),
                                message: item.message,
                                severity: item.severity || 'MAJOR',
                                type: item.type || 'CODE_SMELL',
                                line: item.line
                            });
                        }
                    }
                } else {
                    this.logger.log('WARN', `SonarQube API returned status ${response.status}. Falling back to local scanner.`);
                }
            } catch (err) {
                this.logger.log('WARN', 'Failed to connect to SonarQube Cloud API. Falling back to local scanner.', err);
            }
        }

        if (issues.length === 0) {
            this.logger.log('INFO', `Scanning local target repository files in ${this.targetRepoPath}...`);
            const demoTargetDir = path.join(this.targetRepoPath, 'demo-target');
            const searchDir = fs.existsSync(demoTargetDir) ? demoTargetDir : this.targetRepoPath;

            const scanFiles = (dir: string) => {
                const entries = fs.readdirSync(dir, { withFileTypes: true });
                for (const entry of entries) {
                    const fullPath = path.join(dir, entry.name);
                    if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== '.git' && entry.name !== 'dist' && entry.name !== 'state' && entry.name !== 'runs') {
                        scanFiles(fullPath);
                    } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.ts'))) {
                        const content = fs.readFileSync(fullPath, 'utf-8');
                        const relPath = path.relative(this.targetRepoPath, fullPath).replace(/\\/g, '/');

                        if (content.includes('var total = 0;') || content.includes('var ')) {
                            issues.push({
                                id: `local-vars-${entry.name}`,
                                file: relPath,
                                message: 'Use of var instead of let/const or global state smell',
                                severity: 'MAJOR',
                                type: 'CODE_SMELL'
                            });
                        }
                        if (content.includes('password') && !content.includes('bcrypt') && !content.includes('hash')) {
                            issues.push({
                                id: `local-sec-${entry.name}`,
                                file: relPath,
                                message: 'Potential security vulnerability: storing or comparing passwords without hashing',
                                severity: 'CRITICAL',
                                type: 'VULNERABILITY'
                            });
                        }
                        if (content.includes('console.log')) {
                            issues.push({
                                id: `local-log-${entry.name}`,
                                file: relPath,
                                message: 'Console.log statement left in production code',
                                severity: 'MINOR',
                                type: 'CODE_SMELL'
                            });
                        }
                        if (content.includes('a / b') && !content.includes('=== 0')) {
                            issues.push({
                                id: `local-bug-div-${entry.name}`,
                                file: relPath,
                                message: 'Missing division by zero check',
                                severity: 'MAJOR',
                                type: 'BUG'
                            });
                        }
                    }
                }
            };

            scanFiles(searchDir);
        }

        const pendingIssues = issues.filter(i => !completedIssues.includes(i.id));
        this.logger.log('AGENT', `Debt Scout discovered ${pendingIssues.length} pending issues (${completedIssues.length} already completed).`);
        return pendingIssues;
    }
}
````

## File: src/state/checkpoint.ts
````typescript
import * as fs from 'fs';
import * as path from 'path';

export interface CheckpointData {
    completedIssues: string[];
    failedAttempts: Record<string, string[]>; // issueId -> array of error messages
    currentIssueId?: string;
    cyclesCompleted: number;
    lastUpdated: string;
    status: 'idle' | 'running' | 'paused' | 'completed';
}

const CHECKPOINT_DIR = path.join(process.cwd(), 'state');
const CHECKPOINT_FILE = path.join(CHECKPOINT_DIR, 'checkpoint.json');

export function loadCheckpoint(): CheckpointData {
    try {
        if (!fs.existsSync(CHECKPOINT_DIR)) {
            fs.mkdirSync(CHECKPOINT_DIR, { recursive: true });
        }
        if (fs.existsSync(CHECKPOINT_FILE)) {
            const data = fs.readFileSync(CHECKPOINT_FILE, 'utf-8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error loading checkpoint:', error);
    }
    return {
        completedIssues: [],
        failedAttempts: {},
        cyclesCompleted: 0,
        lastUpdated: new Date().toISOString(),
        status: 'idle'
    };
}

export function saveCheckpoint(data: CheckpointData): void {
    try {
        if (!fs.existsSync(CHECKPOINT_DIR)) {
            fs.mkdirSync(CHECKPOINT_DIR, { recursive: true });
        }
        data.lastUpdated = new Date().toISOString();
        const tmpFile = CHECKPOINT_FILE + '.tmp';
        fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
        fs.renameSync(tmpFile, CHECKPOINT_FILE);
    } catch (error) {
        console.error('Error saving checkpoint:', error);
    }
}
````

## File: .env.example
````
# SonarQube Cloud Configuration (optional, falls back to demo-target/ scanning if empty)
SONAR_TOKEN=your_sonarqube_token_here
SONAR_PROJECT_KEY=your_project_key_here
SONAR_ORG=your_organization_here

# Multi-Project Support & Night-Shift Pacing
TARGET_REPO_PATH=
MAX_ISSUES_PER_CYCLE=2
````

## File: tsconfig.json
````json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "rootDir": "src",
    "outDir": "dist",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  },
  "include": ["src/**/*"]
}
````

## File: src/agents/refactorEngineer.ts
````typescript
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

        this.logger.log('INFO', `Invoking standalone headless tirion CLI for issue ${issue.id}...`);

        try {
            const result = execFileSync('tirion', ['--prompt', prompt], {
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
            const statusOutput = execFileSync('git', ['status', '--porcelain', '--', issue.file], {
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
````

## File: src/agents/regressionJudge.ts
````typescript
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
                execFileSync('git', ['checkout', '--', issue.file], {
                    cwd: this.targetRepoPath,
                    encoding: 'utf-8',
                    shell: process.platform === 'win32'
                });
                this.logger.log('INFO', `Successfully rolled back ${issue.file}.`);
            } catch (gitErr) {
                this.logger.log('ERROR', `Failed to rollback file ${issue.file}:`, gitErr);
                try {
                    execFileSync('git', ['checkout', '.'], { cwd: this.targetRepoPath, encoding: 'utf-8', shell: process.platform === 'win32' });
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
            diffStat = execFileSync('git', ['diff', '--stat'], {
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
````

## File: src/index.ts
````typescript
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
````

## File: .gitignore
````
node_modules/
.env
/state/
````

## File: README.md
````markdown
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
````
