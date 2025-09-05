import 'phaser';
import { gameConfig } from './config';
import { BootScene } from '../scenes/BootScene';
import { LoadingScene } from '../scenes/LoadingScene';
import { TitleScene } from '../scenes/TitleScene';
import { MainMenuScene } from '../scenes/MainMenuScene';
import { LevelSelectScene } from '../scenes/LevelSelectScene';
import { GameScene } from '../scenes/GameScene';
import { TutorialScene } from '../scenes/TutorialScene';
import { PauseScene } from '../scenes/PauseScene';
import { GameOverScene } from '../scenes/GameOverScene';
import { VictoryScene } from '../scenes/VictoryScene';
import { StatsScene } from '../scenes/StatsScene';
import { OptionsScene } from '../scenes/OptionsScene';
import { LockPickingGame } from '../minigames/LockpickMiniGame';
import { LevelScene } from '../scenes/LevelScene';
import { TutorialLevel } from '../scenes/TutorialLevel';
import { UIScene } from '../scenes/UIScene';

export class DuckHeist extends Phaser.Game {
    constructor() {
        const config: Phaser.Types.Core.GameConfig = {
            type: Phaser.AUTO,
            parent: 'game',
            scale: {
                mode: Phaser.Scale.RESIZE,
                parent: 'game',
                width: gameConfig.gameWidth,
                height: gameConfig.gameHeight,
                min: {
                    width: 320,
                    height: 480
                },
                max: {
                    width: 1920,
                    height: 1080
                }
            },
            backgroundColor: '#000000',
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 0, x: 0 },
                    debug: gameConfig.physics.debug
                }
            },
            scene: [
                BootScene,
                LoadingScene,
                TitleScene,
                MainMenuScene,
                LevelSelectScene,
                GameScene,
                TutorialScene,
                PauseScene,
                GameOverScene,
                VictoryScene,
                StatsScene,
                OptionsScene,
                LockPickingGame,
                LevelScene,
                TutorialLevel,
                UIScene
            ],
            input: {
                keyboard: true,
                mouse: true,
                touch: true
            },
            render: {
                pixelArt: true,
                antialias: false
            }
        };
        super(config);
    }
}
