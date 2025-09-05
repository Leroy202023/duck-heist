import { PowerUpType, PowerUpConfig as PowerUpConfigBase } from '../entities/PowerUp';

export interface PowerUpConfigExt extends PowerUpConfigBase {
    scale?: number;
    tint?: number;
    particles?: boolean;
}

export interface LevelConfig {
    key: string;
    name: string;
    description: string;
    difficulty: number;
    requiredScore: number;
    unlockRequirement?: {
        level: string;
        score: number;
    };
    powerUps: PowerUpType[];
}
