import { LevelScore } from '../types/LevelScore';

interface SaveData {
    levels: {
        [key: string]: {
            unlocked: boolean;
            bestScore?: LevelScore;
            bestTime?: number;
            bestGrade?: string;
        };
    };
    settings: {
        soundVolume: number;
        musicVolume: number;
        screenShake: boolean;
    };
    stats: {
        totalScore: number;
        totalHeists: number;
        totalDetections: number;
        totalPlayTime: number;
    };
}

export class SaveManager {
    private static readonly SAVE_KEY = 'duck_heist_save';
    private data: SaveData;

    constructor() {
        this.data = this.loadSave() || this.createNewSave();
    }

    private createNewSave(): SaveData {
        return {
            levels: {
                'TutorialLevel': {
                    unlocked: true
                },
                'Level1': {
                    unlocked: true
                },
                'Level2': {
                    unlocked: false
                },
                'Level3': {
                    unlocked: false
                },
                'Level4': {
                    unlocked: false
                },
                'Level5': {
                    unlocked: false
                }
            },
            settings: {
                soundVolume: 1,
                musicVolume: 0.7,
                screenShake: true
            },
            stats: {
                totalScore: 0,
                totalHeists: 0,
                totalDetections: 0,
                totalPlayTime: 0
            }
        };
    }

    private loadSave(): SaveData | null {
        const saveString = localStorage.getItem(SaveManager.SAVE_KEY);
        if (!saveString) return null;

        try {
            return JSON.parse(saveString);
        } catch (e) {
            console.error('Failed to load save data:', e);
            return null;
        }
    }

    public save(): void {
        try {
            localStorage.setItem(SaveManager.SAVE_KEY, JSON.stringify(this.data));
        } catch (e) {
            console.error('Failed to save game:', e);
        }
    }

    public isLevelUnlocked(levelKey: string): boolean {
        return this.data.levels[levelKey]?.unlocked || false;
    }

    public unlockLevel(levelKey: string): void {
        if (this.data.levels[levelKey]) {
            this.data.levels[levelKey].unlocked = true;
            this.save();
        }
    }

    public updateLevelScore(levelKey: string, score: LevelScore, time: number): void {
        if (!this.data.levels[levelKey]) {
            this.data.levels[levelKey] = {
                unlocked: true,
                bestScore: score,
                bestTime: time,
                bestGrade: this.calculateGrade(score.total)
            };
        } else {
            const level = this.data.levels[levelKey];
            if (!level.bestScore || score.total > level.bestScore.total) {
                level.bestScore = score;
                level.bestGrade = this.calculateGrade(score.total);
            }
            if (!level.bestTime || time < level.bestTime) {
                level.bestTime = time;
            }
        }

        // Update global stats
        this.data.stats.totalScore += score.total;
        this.data.stats.totalHeists++;
        this.data.stats.totalDetections += score.detectionsCount;

        this.save();
    }

    public getLevelData(levelKey: string) {
        return this.data.levels[levelKey];
    }

    public getAllLevelData() {
        return this.data.levels;
    }

    public getSettings() {
        return this.data.settings;
    }

    public updateSettings(settings: Partial<SaveData['settings']>): void {
        this.data.settings = { ...this.data.settings, ...settings };
        this.save();
    }

    public getStats() {
        return this.data.stats;
    }

    public updatePlayTime(seconds: number): void {
        this.data.stats.totalPlayTime += seconds;
        this.save();
    }

    private calculateGrade(score: number): string {
        if (score >= 2500) return 'S';
        if (score >= 2000) return 'A';
        if (score >= 1500) return 'B';
        if (score >= 1000) return 'C';
        if (score >= 500) return 'D';
        return 'F';
    }

    public reset(): void {
        this.data = this.createNewSave();
        this.save();
    }
}
