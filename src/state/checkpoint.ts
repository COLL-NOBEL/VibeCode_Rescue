import * as fs from 'fs';
import * as path from 'path';

export interface CheckpointData {
    completedIssues: string[];
    currentIssueId?: string;
    lastRunTimestamp: string;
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
        lastRunTimestamp: new Date().toISOString(),
        status: 'idle'
    };
}

export function saveCheckpoint(data: CheckpointData): void {
    try {
        if (!fs.existsSync(CHECKPOINT_DIR)) {
            fs.mkdirSync(CHECKPOINT_DIR, { recursive: true });
        }
        data.lastRunTimestamp = new Date().toISOString();
        fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
        console.error('Error saving checkpoint:', error);
    }
}
