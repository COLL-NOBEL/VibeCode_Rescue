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
