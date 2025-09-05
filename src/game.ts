import 'phaser';
import { BootScene } from './scenes/BootScene';
import { LoadingScene } from './scenes/LoadingScene';
import { TitleScene } from './scenes/TitleScene';
import { MainMenuScene } from './scenes/MainMenuScene';
import { ChallengeScene } from './scenes/ChallengeScene';
import { LevelSelectScene } from './scenes/LevelSelectScene';
import { GameScene } from './scenes/GameScene';
import { TutorialScene } from './scenes/TutorialScene';
import { PauseScene } from './scenes/PauseScene';
import { GameOverScene } from './scenes/GameOverScene';
import { VictoryScene } from './scenes/VictoryScene';
import { OptionsScene } from './scenes/OptionsScene';
import { StatsScene } from './scenes/StatsScene';
import { LockPickingMinigame } from './minigames/LockPickingGame';
import { DistractionGame } from './minigames/DistractionGame';

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 },
            debug: process.env.NODE_ENV === 'development'
        }
    },
    scene: [
        BootScene,
        LoadingScene,
        TitleScene,
        MainMenuScene,
        ChallengeScene,
        LevelSelectScene,
        GameScene,
        TutorialScene,
        PauseScene,
        GameOverScene,
        VictoryScene,
        OptionsScene,
        StatsScene,
        LockPickingMinigame,
        DistractionGame
    ],
    pixelArt: false, // Smooth graphics for modern mobile look
    scale: {
        mode: Phaser.Scale.RESIZE, // Dynamic resizing for mobile
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: window.innerWidth,
        height: window.innerHeight,
        min: {
            width: 320,  // Minimum mobile width
            height: 480  // Minimum mobile height
        },
        max: {
            width: window.innerWidth,
            height: window.innerHeight
        },
        // Expand to fill screen on mobile
        expandParent: true,
        fullscreenTarget: document.body
    },
    backgroundColor: '#1a1a2e',
    // Enhanced mobile-friendly settings
    input: {
        activePointers: 3, // Support for multi-touch gestures
        touch: {
            capture: true
        },
        mouse: true
    },
    // Performance optimizations for mobile
    render: {
        pixelArt: false,
        antialias: true,
        roundPixels: false,
        powerPreference: 'high-performance',
        transparent: false
    },
    // Audio settings optimized for mobile
    audio: {
        disableWebAudio: false,
        noAudio: false
    },
    // Disable right-click context menu on mobile
    disableContextMenu: true,
    // Parent container for full-screen mobile
    parent: 'game'
};

export default new Phaser.Game(config);
