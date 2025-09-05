import { Scene } from 'phaser';
import { MiniGame, MiniGameConfig } from './MiniGame';
import { LockPickingGame } from './LockpickMiniGame';
import { MiniGameType } from '../types/MiniGameType';
import { GameScene } from '../types/GameScene';

export interface MiniGameManagerConfig {
    difficulty?: number;
    getPowerUpStrength?: (type: string) => number;
}

export class MiniGameManager {
    private scene: GameScene;
    private currentGame: MiniGame | null = null;

    constructor(scene: GameScene) {
        this.scene = scene;
    }

    startLockPickingGame(config: Partial<MiniGameManagerConfig>): Promise<boolean> {
        this.currentGame = new LockPickingGame(this.scene);
        
        const fullConfig: MiniGameConfig = {
            type: MiniGameType.LOCK_PICKING,
            difficulty: config.difficulty ?? 0.5,
            timeLimit: 10000
        };

        return new Promise((resolve) => {
            if (this.currentGame) {
                this.currentGame.init(fullConfig);
                
                // Set up scene transition handling
                const sceneKey = this.scene.scene.key;
                this.scene.scene.get('LockPickingGame').events.once('shutdown', (sys: Phaser.Scenes.Systems, data: any) => {
                    if (data && data.miniGameResult) {
                        this.scene.onMiniGameComplete(data.miniGameResult);
                        resolve(data.miniGameResult.success);
                    } else {
                        resolve(false);
                    }
                });
                
                // Start the minigame scene
                this.currentGame.start();
            } else {
                resolve(false);
            }
        });
    }
}