import { PowerUp, PowerUpType, PowerUpConfig } from '../PowerUp';
import { GameScene } from '../../types/GameScene';

export class SpeedQuackPowerUp extends PowerUp {
    private originalSpeed: number = 0;
    private speedMultiplier: number = 1.5;

    constructor(scene: GameScene, x: number, y: number) {
        const config: PowerUpConfig = {
            duration: 5000,  // 5 seconds
            cooldown: 15000, // 15 seconds
            sprite: 'power_up_speed'
        };
        super(scene, x, y, PowerUpType.SPEED_QUACK, config);
    }

    protected onActivate(): void {
        const player = this.scene.player;
        if (player) {
            this.originalSpeed = player.getSpeed();
            player.setSpeed(this.originalSpeed * this.speedMultiplier);

            // Visual effect
            this.scene.tweens.add({
                targets: player,
                alpha: 0.7,
                duration: 200,
                yoyo: true,
                repeat: -1
            });
        }
    }

    protected onDeactivate(): void {
        const player = this.scene.player;
        if (player) {
            player.setSpeed(this.originalSpeed);
            this.scene.tweens.killTweensOf(player);
            player.setAlpha(1);
        }
    }
}
