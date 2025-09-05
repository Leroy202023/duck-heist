import { Scene } from 'phaser';
import { MiniGameType } from '../types/MiniGameType';

export interface MiniGameConfig {
    type: MiniGameType;
    difficulty: number;
    timeLimit?: number;
}

export interface MiniGameResult {
    success: boolean;
    score: number;
    timeTaken: number;
    perfect: boolean;
}

export interface MiniGame {
    init(config: MiniGameConfig): void;
    start(): void;
    update(delta: number): void;
    end(): MiniGameResult;
}
