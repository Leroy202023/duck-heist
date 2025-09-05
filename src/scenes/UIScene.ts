import { Scene } from 'phaser';
import { PowerUpType } from '../types/PowerUpType';
import { Player } from '../entities/Player';

export class UIScene extends Scene {
    private staminaBar!: Phaser.GameObjects.Graphics;
    private stealthIndicator!: Phaser.GameObjects.Container;
    private noiseIndicator!: Phaser.GameObjects.Container;
    private powerUpDisplays: Map<PowerUpType, Phaser.GameObjects.Container> = new Map();
    private scoreText!: Phaser.GameObjects.Text;
    private timeText!: Phaser.GameObjects.Text;
    private player?: Player;

    constructor() {
        super({ key: 'UIScene' });
    }

    create(): void {
        // Get reference to the player from the game scene
        const gameScene = this.scene.get('GameScene');
        this.player = gameScene.children.getByName('player') as Player;

        this.createStaminaBar();
        this.createStealthIndicator();
        this.createNoiseIndicator();
        this.createScoreDisplay();
        this.createTimeDisplay();
        this.createPowerUpDisplays();

        // Keep the UI scene active and on top
        this.scene.bringToTop();
    }

    private createStaminaBar(): void {
        this.staminaBar = this.add.graphics();
        this.updateStaminaBar();
    }

    private createStealthIndicator(): void {
        this.stealthIndicator = this.add.container(50, 550);

        // Background circle
        const bg = this.add.circle(0, 0, 20, 0x333333);
        
        // Icon
        const icon = this.add.text(0, 0, '👣', {
            fontSize: '20px'
        }).setOrigin(0.5);

        this.stealthIndicator.add([bg, icon]);
    }

    private createNoiseIndicator(): void {
        this.noiseIndicator = this.add.container(100, 550);

        // Create noise rings
        const rings = [
            this.add.circle(0, 0, 30, 0xff0000, 0.1),
            this.add.circle(0, 0, 20, 0xff0000, 0.2),
            this.add.circle(0, 0, 10, 0xff0000, 0.3)
        ];

        this.noiseIndicator.add(rings);
    }

    private createScoreDisplay(): void {
        this.scoreText = this.add.text(10, 10, 'Score: 0', {
            fontSize: '24px',
            color: '#ffffff'
        });
    }

    private createTimeDisplay(): void {
        this.timeText = this.add.text(10, 40, 'Time: 0:00', {
            fontSize: '24px',
            color: '#ffffff'
        });
    }

    private createPowerUpDisplays(): void {
        const powerUpTypes = Object.values(PowerUpType);
        powerUpTypes.forEach((type, index) => {
            const container = this.add.container(700, 50 + index * 60);

            // Background
            const bg = this.add.rectangle(0, 0, 50, 50, 0x333333)
                .setStrokeStyle(1, 0xffffff);

            // Icon (using text emoji for now, replace with sprites later)
            const icon = this.add.text(0, 0, this.getPowerUpIcon(type), {
                fontSize: '24px'
            }).setOrigin(0.5);

            // Timer text
            const timer = this.add.text(0, 25, '', {
                fontSize: '12px',
                color: '#ffffff'
            }).setOrigin(0.5);

            container.add([bg, icon, timer]);
            this.powerUpDisplays.set(type, container);

            // Initially hide the power-up display
            container.setAlpha(0.5);
        });
    }

    private getPowerUpIcon(type: PowerUpType): string {
        switch (type) {
            case PowerUpType.SPEED_BOOST: return '⚡';
            case PowerUpType.STEALTH: return '👻';
            case PowerUpType.LOCK_MASTERY: return '🔓';
            default: return '?';
        }
    }

    update(time: number, delta: number): void {
        if (!this.player) return;

        // Update stamina bar
        this.updateStaminaBar();

        // Update stealth indicator
        this.updateStealthIndicator();

        // Update noise indicator
        this.updateNoiseIndicator();

        // Update power-up displays
        this.updatePowerUpDisplays();

        // Update score and time
        this.updateScore();
        this.updateTime(time);
    }

    private updateStaminaBar(): void {
        if (!this.player) return;

        const width = 200;
        const height = 10;
        const x = 10;
        const y = 70;
        const stamina = this.player.getStaminaPercentage();

        this.staminaBar.clear();

        // Background
        this.staminaBar.fillStyle(0x333333);
        this.staminaBar.fillRect(x, y, width, height);

        // Stamina level
        const color = stamina > 30 ? 0x00ff00 : 0xff0000;
        this.staminaBar.fillStyle(color);
        this.staminaBar.fillRect(x, y, width * (stamina / 100), height);
    }

    private updateStealthIndicator(): void {
        if (!this.player) return;

        const isStealthed = this.player.getStealthMode();
        this.stealthIndicator.setAlpha(isStealthed ? 1 : 0.5);
    }

    private updateNoiseIndicator(): void {
        if (!this.player) return;

        const noiseLevel = this.player.getNoiseRadius() / 100;
        this.noiseIndicator.setScale(noiseLevel);
    }

    private updatePowerUpDisplays(): void {
        // This would be updated based on active power-ups
        // We'll implement this when we add the power-up system
    }

    private updateScore(): void {
        // This would be updated based on the score manager
        // We'll implement this when we add the scoring system
    }

    private updateTime(time: number): void {
        const seconds = Math.floor(time / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        this.timeText.setText(`Time: ${minutes}:${remainingSeconds.toString().padStart(2, '0')}`);
    }

    public showMessage(message: string, duration: number = 2000): void {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        const text = this.add.text(centerX, centerY - 50, message, {
            fontSize: '32px',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5);

        this.tweens.add({
            targets: text,
            alpha: { from: 1, to: 0 },
            y: centerY - 100,
            duration: duration,
            ease: 'Power2',
            onComplete: () => text.destroy()
        });
    }

    public showAlert(x: number, y: number, type: 'alert' | 'warning' | 'info'): void {
        const icon = this.add.text(x, y, this.getAlertIcon(type), {
            fontSize: '32px'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: icon,
            y: y - 50,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => icon.destroy()
        });
    }

    private getAlertIcon(type: 'alert' | 'warning' | 'info'): string {
        switch (type) {
            case 'alert': return '❗';
            case 'warning': return '⚠️';
            case 'info': return 'ℹ️';
        }
    }
}
