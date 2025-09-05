import { Scene } from 'phaser';
import { MiniGameType } from '../types/MiniGameType';
import { MiniGame, MiniGameConfig, MiniGameResult } from '../types/MiniGame';
import { LockPickingMinigame } from '../minigames/LockPickingGame';
import { ComputerHackMiniGame } from '../minigames/ComputerHackMiniGame';
import { QuickTimeMinigame, QuickTimeMinigameScene } from '../minigames/QuickTimeMinigame';

export class MiniGameManager {
    private scene: Scene;
    private currentGame: MiniGame | null = null;

    constructor(scene: Scene) {
        this.scene = scene;
    }

    startMiniGame(config: MiniGameConfig): void {
        if (this.currentGame) {
            this.endCurrentGame();
        }

        this.currentGame = this.createMiniGame(config.type);
        this.currentGame.init(config);
        this.currentGame.start();
    }

    private createMiniGame(type: MiniGameType): MiniGame {
        switch (type) {
            case MiniGameType.LOCK_PICKING:
                return new LockPickingMinigame(this.scene);
            case MiniGameType.COMPUTER_HACK:
                return new ComputerHackMiniGame(this.scene);
            case MiniGameType.QUICK_TIME:
                const quickTimeScene = this.scene.scene.add('QuickTimeMinigameScene', QuickTimeMinigameScene, true) as Scene;
                return new QuickTimeMinigame(quickTimeScene);
            default:
                throw new Error(`Unknown mini-game type: ${type}`);
        }
    }

    update(delta: number): void {
        if (this.currentGame) {
            this.currentGame.update(delta);
        }
    }

    endCurrentGame(): MiniGameResult | null {
        if (!this.currentGame) return null;
        const result = this.currentGame.end();
        this.currentGame = null;
        return result;
    }

    isGameActive(): boolean {
        return this.currentGame !== null;
    }
}
