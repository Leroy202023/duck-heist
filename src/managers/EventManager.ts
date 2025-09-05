import { Scene } from 'phaser';
import { SaveManager } from './SaveManager';

type GameEventType = 
    | 'levelComplete'
    | 'levelFailed'
    | 'achievementUnlocked'
    | 'powerUpCollected'
    | 'scoreUpdate'
    | 'playerDetected'
    | 'playerHidden'
    | 'itemCollected'
    | 'saveGame'
    | 'settingsChanged';

interface GameEvent {
    type: GameEventType;
    data?: any;
}

export class EventManager {
    private static instance: EventManager;
    private saveManager: SaveManager;
    private eventListeners: { [key in GameEventType]?: ((data: any) => void)[] } = {};
    private achievementQueue: string[] = [];
    private achievementDisplayTimer?: Phaser.Time.TimerEvent;

    private constructor() {
        this.saveManager = new SaveManager();
    }

    public static getInstance(): EventManager {
        if (!EventManager.instance) {
            EventManager.instance = new EventManager();
        }
        return EventManager.instance;
    }

    public on(event: GameEventType, callback: (data: any) => void): void {
        if (!this.eventListeners[event]) {
            this.eventListeners[event] = [];
        }
        this.eventListeners[event]?.push(callback);
    }

    public off(event: GameEventType, callback: (data: any) => void): void {
        const listeners = this.eventListeners[event];
        if (listeners) {
            const index = listeners.indexOf(callback);
            if (index !== -1) {
                listeners.splice(index, 1);
            }
        }
    }

    public emit(event: GameEvent): void {
        const listeners = this.eventListeners[event.type];
        if (listeners) {
            listeners.forEach(callback => callback(event.data));
        }

        // Handle specific events
        switch (event.type) {
            case 'levelComplete':
                this.handleLevelComplete(event.data);
                break;
            case 'achievementUnlocked':
                this.handleAchievement(event.data);
                break;
            case 'saveGame':
                this.handleSaveGame(event.data);
                break;
            case 'settingsChanged':
                this.handleSettingsChanged(event.data);
                break;
        }
    }

    private handleLevelComplete(data: {
        levelKey: string;
        score: number;
        time: number;
        powerUpsCollected: string[];
        detections: number;
    }): void {
        // Save level progress
        this.saveManager.saveLevelProgress(
            data.levelKey,
            data.score,
            data.time,
            true,
            data.powerUpsCollected
        );

        // Check for achievements
        this.checkLevelAchievements(data);
    }

    private handleAchievement(achievementId: string): void {
        // Add to queue
        this.achievementQueue.push(achievementId);

        // Start displaying achievements if not already started
        if (!this.achievementDisplayTimer) {
            this.displayNextAchievement();
        }
    }

    private displayNextAchievement(): void {
        if (this.achievementQueue.length === 0) {
            this.achievementDisplayTimer = undefined;
            return;
        }

        const achievementId = this.achievementQueue.shift();
        if (achievementId) {
            // Save achievement
            this.saveManager.addGlobalAchievement(achievementId);

            // Show achievement popup in current scene
            const scene = this.getCurrentScene();
            if (scene) {
                this.showAchievementPopup(scene, achievementId);
            }
        }
    }

    private showAchievementPopup(scene: Scene, achievementId: string): void {
        // Create achievement popup container
        const container = scene.add.container(
            scene.cameras.main.width,
            scene.cameras.main.height - 100
        );

        // Create background
        const background = scene.add.rectangle(
            0,
            0,
            400,
            80,
            0x000000,
            0.8
        );

        // Create icon
        const icon = scene.add.image(-150, 0, `achievement_${achievementId}`);
        icon.setScale(0.5);

        // Create text
        const text = scene.add.text(
            -100,
            -15,
            'Achievement Unlocked!',
            {
                fontSize: '20px',
                color: '#ffffff'
            }
        );

        const description = scene.add.text(
            -100,
            10,
            `You've earned: ${achievementId}`,
            {
                fontSize: '16px',
                color: '#ffff00'
            }
        );

        container.add([background, icon, text, description]);

        // Animate in
        scene.tweens.add({
            targets: container,
            x: scene.cameras.main.width - 220,
            duration: 1000,
            ease: 'Back.out',
            onComplete: () => {
                // Show for 3 seconds then animate out
                scene.time.delayedCall(3000, () => {
                    scene.tweens.add({
                        targets: container,
                        x: scene.cameras.main.width + 400,
                        duration: 1000,
                        ease: 'Back.in',
                        onComplete: () => {
                            container.destroy();
                            this.achievementDisplayTimer = scene.time.delayedCall(
                                500,
                                () => this.displayNextAchievement()
                            );
                        }
                    });
                });
            }
        });
    }

    private handleSaveGame(data: any): void {
        // Handle auto-save based on settings
        const settings = this.saveManager.getSettings();
        if (settings.autoSave) {
            this.saveManager.persistSaveData();
        }
    }

    private handleSettingsChanged(settings: any): void {
        this.saveManager.updateSettings(settings);
    }

    private checkLevelAchievements(data: {
        levelKey: string;
        score: number;
        time: number;
        powerUpsCollected: string[];
        detections: number;
    }): void {
        // First heist achievement
        if (data.levelKey === 'BankLevel') {
            this.emit({
                type: 'achievementUnlocked',
                data: 'first_heist'
            });
        }

        // Speed run achievement
        if (data.time < 120) { // 2 minutes
            this.emit({
                type: 'achievementUnlocked',
                data: 'speed_demon'
            });
        }

        // Perfect score achievement
        if (data.score >= 5000) {
            this.emit({
                type: 'achievementUnlocked',
                data: 'master_thief'
            });
        }

        // Power-up collector achievement
        const totalPowerUps = new Set(data.powerUpsCollected).size;
        if (totalPowerUps >= 3) {
            this.emit({
                type: 'achievementUnlocked',
                data: 'power_collector'
            });
        }

        // Stealth master achievement
        if (data.detections === 0) {
            this.emit({
                type: 'achievementUnlocked',
                data: 'stealth_master'
            });
        }
    }

    private getCurrentScene(): Scene | null {
        // Get the currently active scene
        const game = (window as any).game as Phaser.Game;
        if (!game) return null;

        const activeScene = game.scene.scenes.find(scene => scene.scene.isActive());
        return activeScene || null;
    }
}
