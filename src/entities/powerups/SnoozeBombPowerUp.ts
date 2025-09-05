import { PowerUp, PowerUpType, PowerUpConfig } from '../PowerUp';
import { GameScene } from '../../types/GameScene';

export class SnoozeBombPowerUp extends PowerUp {
    constructor(scene: GameScene, x: number, y: number) {
        const config: PowerUpConfig = {
            duration: 10000, // 10 seconds
            cooldown: 30000, // 30 seconds
            sprite: 'power_up_snooze',
            effectRadius: 300
        };
        super(scene, x, y, PowerUpType.SNOOZE_BOMB, config);
    }

    protected onActivate(): void {
        if (!this.scene.textures.exists('sleep_particle')) {
            // Create a dynamic sleep particle texture if it doesn't exist
            const graphics = this.scene.add.graphics();
            graphics.lineStyle(2, 0xffffff);
            graphics.beginPath();
            graphics.arc(8, 8, 4, 0, Math.PI * 2);
            graphics.strokePath();
            graphics.generateTexture('sleep_particle', 16, 16);
            graphics.destroy();
        }

        // Visual effect - expanding circle
        const effectCircle = this.scene.add.circle(
            this.scene.player.x,
            this.scene.player.y,
            5,
            0x6666ff,
            0.4
        );

        const effectRadius = this.config.effectRadius ?? 300;
        this.scene.tweens.add({
            targets: effectCircle,
            scale: effectRadius / 5,
            alpha: 0,
            duration: 1000,
            ease: 'Power2',
            onComplete: () => {
                effectCircle.destroy();
            }
        });

        // Put all NPCs within radius to sleep
        this.scene.npcManager.putAllNPCsToSleep(this.config.duration);

        // Create particle manager and emitter for sleep effect
        const particleManager = this.scene.add.particles(0, 0, 'sleep_particle', {
            speed: { min: 50, max: 100 },
            angle: { min: 0, max: 360 },
            scale: { start: 1, end: 0 },
            lifespan: { min: 1000, max: 2000 },
            quantity: 2,
            frequency: 100,
            blendMode: 'ADD',
            follow: this.scene.player
        });

        // Stop particles after duration
        this.scene.time.delayedCall(this.config.duration, () => {
            particleManager.destroy();
        });
    }

    protected onDeactivate(): void {
        // No need for deactivate as the effects are time-based
    }
}
