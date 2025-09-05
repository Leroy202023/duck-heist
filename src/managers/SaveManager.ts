import { Settings } from '../types/Settings';

export interface SaveData {
    levels: {
        [key: string]: {
            bestScore: number;
            bestTime: number;
            completed: boolean;
            unlockedPowerUps: string[];
            achievements: string[];
        };
    };
    totalScore: number;
    globalAchievements: string[];
    settings: Settings;
}

export class SaveManager {
    private static readonly SAVE_KEY = 'duck_heist_save';
    private saveData: SaveData;

    constructor() {
        this.saveData = this.loadSaveData();
    }

    private loadSaveData(): SaveData {
        const savedData = localStorage.getItem(SaveManager.SAVE_KEY);
        if (savedData) {
            try {
                return JSON.parse(savedData);
            } catch (e) {
                console.error('Failed to parse save data:', e);
            }
        }

        // Return default save data if none exists or parsing fails
        return {
            levels: {
                'BankLevel': {
                    bestScore: 0,
                    bestTime: 0,
                    completed: false,
                    unlockedPowerUps: [],
                    achievements: []
                }
            },
            totalScore: 0,
            globalAchievements: [],
            settings: {
                music: 0.7,
                sfx: 0.7,
                masterVolume: 1.0,
                ambientVolume: 0.5,
                difficulty: 'normal',
                autoSave: true,
                tutorialHints: true,
                screenShake: true,
                fullscreen: false,
                vsync: true,
                pixelArt: true,
                particleQuality: 'high',
                tutorialCompleted: false
            }
        };
    }

    public saveLevelProgress(
        levelKey: string,
        score: number,
        time: number,
        completed: boolean,
        unlockedPowerUps: string[] = [],
        achievements: string[] = []
    ): void {
        const levelData = this.saveData.levels[levelKey] || {
            bestScore: 0,
            bestTime: 0,
            completed: false,
            unlockedPowerUps: [],
            achievements: []
        };

        // Update best score and time if better than previous
        if (score > levelData.bestScore) {
            levelData.bestScore = score;
        }
        if (time < levelData.bestTime || levelData.bestTime === 0) {
            levelData.bestTime = time;
        }

        // Update completion status
        if (completed) {
            levelData.completed = true;
        }

        // Add new power-ups and achievements
        levelData.unlockedPowerUps = this.deduplicateArray([...levelData.unlockedPowerUps, ...unlockedPowerUps]);
        levelData.achievements = this.deduplicateArray([...levelData.achievements, ...achievements]);

        // Update level data
        this.saveData.levels[levelKey] = levelData;

        // Update total score
        this.saveData.totalScore = Object.values(this.saveData.levels)
            .reduce((total, level) => total + level.bestScore, 0);

        this.persistSaveData();
    }

    public updateSettings(partialSettings: Partial<Settings>): void {
        this.saveData.settings = {
            ...this.saveData.settings,
            ...partialSettings
        };
        this.persistSaveData();
    }

    public addGlobalAchievement(achievement: string): void {
        if (!this.saveData.globalAchievements.includes(achievement)) {
            this.saveData.globalAchievements.push(achievement);
            this.persistSaveData();
        }
    }

    public getLevelProgress(levelKey: string): {
        bestScore: number;
        bestTime: number;
        completed: boolean;
        unlockedPowerUps: string[];
        achievements: string[];
    } {
        return this.saveData.levels[levelKey] || {
            bestScore: 0,
            bestTime: 0,
            completed: false,
            unlockedPowerUps: [],
            achievements: []
        };
    }

    public getTotalScore(): number {
        return this.saveData.totalScore;
    }

    public getSettings(): Settings {
        return this.saveData.settings;
    }

    public getGlobalAchievements(): string[] {
        return this.saveData.globalAchievements;
    }

    public isLevelUnlocked(levelKey: string): boolean {
        switch (levelKey) {
            case 'BankLevel':
                return true; // First level is always unlocked
            case 'MuseumLevel':
                return this.saveData.levels['BankLevel']?.completed || false;
            case 'CasinoLevel':
                return this.saveData.levels['MuseumLevel']?.completed || false;
            default:
                return false;
        }
    }

    public resetProgress(): void {
        const settings = this.saveData.settings; // Preserve settings
        this.saveData = {
            levels: {
                'BankLevel': {
                    bestScore: 0,
                    bestTime: 0,
                    completed: false,
                    unlockedPowerUps: [],
                    achievements: []
                }
            },
            totalScore: 0,
            globalAchievements: [],
            settings
        };
        this.persistSaveData();
    }

    public persistSaveData(): void {
        try {
            localStorage.setItem(SaveManager.SAVE_KEY, JSON.stringify(this.saveData));
        } catch (e) {
            console.error('Failed to save game data:', e);
        }
    }

    private deduplicateArray<T>(arr: T[]): T[] {
        return arr.filter((item, index) => arr.indexOf(item) === index);
    }
}
