import * as fs from 'fs';
import * as path from 'path';
import { Logger } from '../utils/logger';
import { createOmega, agent } from '@future-agi/omega-core';
import { FileMemoryStore } from '@future-agi/omega-memory';

export interface CodeIssue {
    id: string;
    file: string;
    message: string;
    severity: string;
    type: string;
    line?: number;
}

export class DebtScoutAgent {
    private logger: Logger;
    private memoryStore: FileMemoryStore;

    constructor(logger: Logger) {
        this.logger = logger;
        this.memoryStore = new FileMemoryStore(path.join(process.cwd(), 'state', 'memory.json'));
    }

    public async discoverIssues(completedIssues: string[]): Promise<CodeIssue[]> {
        this.logger.log('AGENT', 'Debt Scout starting issue discovery...');
        
        let issues: CodeIssue[] = [];

        // Try SonarQube Cloud API if configured in .env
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
                                severity: item.severity,
                                type: item.type,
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

        // Fallback or addition: scan local files in demo-target/
        if (issues.length === 0) {
            this.logger.log('INFO', 'Falling back to scanning local files in demo-target/...');
            const demoTargetDir = path.join(process.cwd(), 'demo-target');
            if (fs.existsSync(demoTargetDir)) {
                const files = fs.readdirSync(demoTargetDir);
                for (const file of files) {
                    if (file.endsWith('.js')) {
                        const filePath = path.join(demoTargetDir, file);
                        const content = fs.readFileSync(filePath, 'utf-8');

                        if (content.includes('var total = 0;') || content.includes('var ')) {
                            issues.push({
                                id: `local-vars-${file}`,
                                file: `demo-target/${file}`,
                                message: 'Use of var instead of let/const / global state smell',
                                severity: 'MAJOR',
                                type: 'CODE_SMELL'
                            });
                        }
                        if (content.includes('plain text passwords') || content.includes('password') && !content.includes('bcrypt')) {
                            issues.push({
                                id: `local-sec-${file}`,
                                file: `demo-target/${file}`,
                                message: 'Potential security vulnerability: storing or comparing passwords without hashing',
                                severity: 'CRITICAL',
                                type: 'VULNERABILITY'
                            });
                        }
                        if (content.includes('console.log')) {
                            issues.push({
                                id: `local-log-${file}`,
                                file: `demo-target/${file}`,
                                message: 'Console.log statement left in production code',
                                severity: 'MINOR',
                                type: 'CODE_SMELL'
                            });
                        }
                        if (content.includes('a / b') && !content.includes('=== 0')) {
                            issues.push({
                                id: `local-bug-div-${file}`,
                                file: `demo-target/${file}`,
                                message: 'Missing division by zero check',
                                severity: 'MAJOR',
                                type: 'BUG'
                            });
                        }
                    }
                }
            }
        }

        const pendingIssues = issues.filter(i => !completedIssues.includes(i.id));
        this.logger.log('AGENT', `Debt Scout discovered ${pendingIssues.length} pending issues (${completedIssues.length} already completed).`);
        return pendingIssues;
    }
}
