import 'phaser';
import { GameConfig } from '../config/GameConfig';
import { BootScene } from '../scenes/BootScene';
import { LoadingScene } from '../scenes/LoadingScene';
import { MainMenuScene } from '../scenes/MainMenuScene';
import { GameScene } from '../scenes/GameScene';
import { PauseScene } from '../scenes/PauseScene';
import { UIScene } from '../scenes/UIScene';

export class DuckHeist extends Phaser.Game {
    constructor() {
        const config: Phaser.Types.Core.GameConfig = {
            type: Phaser.AUTO,
            parent: 'game',
            width: GameConfig.width,
            height: GameConfig.height,
            backgroundColor: GameConfig.backgroundColor,
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { x: 0, y: 0 },
                    debug: GameConfig.physics.arcade.debug
                }
            },
            scene: [
                BootScene,
                LoadingScene,
                MainMenuScene,
                GameScene,
                PauseScene,
                UIScene
            ],
            scale: {
                mode: Phaser.Scale.FIT,
                autoCenter: Phaser.Scale.CENTER_BOTH
            },
            pixelArt: true,
            input: {
                keyboard: true,
                mouse: true,
                touch: true,
                gamepad: true
            }
        };

        super(config);
    }
}
