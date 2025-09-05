import { Scene } from 'phaser';
import { PowerUpType } from '../types/PowerUpType';
import type { PowerUpConfig } from '../types/PowerUpConfig';

export class PowerUp extends Phaser.GameObjects.Sprite {
    public readonly id: string;
    private config: PowerUpConfig;
    private floatTween?: Phaser.Tweens.Tween;
    private glowTween?: Phaser.Tweens.Tween;

    constructor(scene: Scene, x: number, y: number, config: PowerUpConfig) {
        super(scene, x, y, `powerup_${config.type}`);
        scene.add.existing(this);
        this.id = `powerup_${Math.random().toString(36).substr(2, 9)}`;
        this.config = config;

        // Set up physics
        scene.physics.add.existing(this);
        if (this.body instanceof Phaser.Physics.Arcade.Body) {
            this.body.setImmovable(true);
        }

        // Create floating animation
        this.floatTween = scene.tweens.add({
            targets: this,
            y: y - 10,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Create glow effect
        this.glowTween = scene.tweens.add({
            targets: this,
            alpha: 0.7,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Linear'
        });

        // Generate texture if it doesn't exist
        if (!scene.textures.exists(`powerup_${config.type}`)) {
            this.generateTexture();
        }
    }

    public getConfig(): PowerUpConfig {
        return this.config;
    }

    private generateTexture(): void {
        const graphics = this.scene.add.graphics();
        
        // Base circle
        graphics.lineStyle(2, 0xffffff);
        graphics.fillStyle(this.getPowerUpColor());
        graphics.fillCircle(16, 16, 14);
        graphics.strokeCircle(16, 16, 14);

        // Add icon based on power-up type
        this.drawPowerUpIcon(graphics);
        
        // Generate the texture
        graphics.generateTexture(`powerup_${this.config.type}`, 32, 32);
        graphics.destroy();
    }

    private getPowerUpColor(): number {
        switch (this.config.type) {
            case PowerUpType.SPEED_BOOST:
                return 0x00ff00;
            case PowerUpType.STEALTH:
                return 0x0000ff;
            case PowerUpType.LOCK_MASTERY:
                return 0xffff00;
            default:
                return 0xffffff;
        }
    }

    private drawPowerUpIcon(graphics: Phaser.GameObjects.Graphics): void {
        graphics.lineStyle(2, 0xffffff);
        
        switch (this.config.type) {
            case PowerUpType.SPEED_BOOST:
                // Lightning bolt
                const points = [
                    { x: 16, y: 8 },
                    { x: 12, y: 16 },
                    { x: 16, y: 16 },
                    { x: 12, y: 24 }
                ];
                graphics.beginPath();
                graphics.moveTo(points[0].x, points[0].y);
                for (let i = 1; i < points.length; i++) {
                    graphics.lineTo(points[i].x, points[i].y);
                }
                graphics.strokePath();
                break;

            case PowerUpType.STEALTH:
                // Eye icon
                graphics.strokeEllipse(12, 16, 8, 6);
                graphics.fillCircle(12, 16, 2);
                break;

            case PowerUpType.LOCK_MASTERY:
                // Key icon
                graphics.strokeCircle(12, 12, 4);
                graphics.lineBetween(12, 16, 12, 22);
                graphics.lineBetween(12, 22, 14, 22);
                break;
        }
    }

    destroy(fromScene?: boolean): void {
        this.floatTween?.stop();
        this.glowTween?.stop();
        super.destroy(fromScene);
    }
}
