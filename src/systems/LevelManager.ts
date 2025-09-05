import { Scene } from 'phaser';
import { LevelScore } from './ScoreManager';

export interface LevelData {
    key: string;
    name: string;
    description: string;
    difficulty: number;
    unlocked: boolean;
    bestScore?: LevelScore;
    bestGrade?: string;
}

export class LevelManager {
    private levels: LevelData[] = [
        {
            key: 'TutorialLevel',
            name: 'Tutorial Mission',
            description: 'Learn the basics of heisting',
            difficulty: 1,
            unlocked: true
        },
        {
            key: 'MansionLevel',
            name: 'Mansion Heist',
            description: 'Infiltrate a luxurious mansion',
            difficulty: 2,
            unlocked: false
        },
        {
            key: 'BankLevel',
            name: 'Bank Job',
            description: 'Rob the city bank',
            difficulty: 3,
            unlocked: false
        },
        {
            key: 'MuseumLevel',
            name: 'Museum Caper',
            description: 'Steal the priceless artifacts',
            difficulty: 4,
            unlocked: false
        },
        {
            key: 'FortressLevel',
            name: 'The Final Score',
            description: 'Break into the most secure facility',
            difficulty: 5,
            unlocked: false
        }
    ];

    private currentLevelIndex: number = 0;

    constructor() {
        this.loadProgress();
    }

    public getLevels(): LevelData[] {
        return this.levels;
    }

    public getCurrentLevel(): LevelData {
        return this.levels[this.currentLevelIndex];
    }

    public unlockNextLevel(): void {
        if (this.currentLevelIndex < this.levels.length - 1) {
            this.levels[this.currentLevelIndex + 1].unlocked = true;
            this.saveProgress();
        }
    }

    public setCurrentLevel(index: number): void {
        if (index >= 0 && index < this.levels.length && this.levels[index].unlocked) {
            this.currentLevelIndex = index;
        }
    }

    public updateLevelScore(levelKey: string, score: LevelScore, grade: string): void {
        const level = this.levels.find(l => l.key === levelKey);
        if (level) {
            if (!level.bestScore || score.total > level.bestScore.total) {
                level.bestScore = score;
                level.bestGrade = grade;
                this.saveProgress();
            }
        }
    }

    private loadProgress(): void {
        const savedProgress = localStorage.getItem('duckHeist_progress');
        if (savedProgress) {
            const progress = JSON.parse(savedProgress);
            this.levels = this.levels.map(level => ({
                ...level,
                ...progress[level.key]
            }));
        }
    }

    private saveProgress(): void {
        const progress: { [key: string]: Partial<LevelData> } = {};
        this.levels.forEach(level => {
            progress[level.key] = {
                unlocked: level.unlocked,
                bestScore: level.bestScore,
                bestGrade: level.bestGrade
            };
        });
        localStorage.setItem('duckHeist_progress', JSON.stringify(progress));
    }
}
