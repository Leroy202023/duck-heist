import { PowerUp, PowerUpType, PowerUpConfig } from '../PowerUp';
import { GameScene } from '../../types/GameScene';

export class StealthFeathersPowerUp extends PowerUp {
    constructor(scene: GameScene, x: number, y: number) {
        const config: PowerUpConfig = {
            duration: 7000,  // 7 seconds
            cooldown: 20000, // 20 seconds
            sprite: 'power_up_stealth'
        };
        super(scene, x, y, PowerUpType.STEALTH_FEATHERS, config);
    }

    protected onActivate(): void {
        const player = this.scene.player;
        if (player) {
            // Make player semi-transparent
            this.scene.tweens.add({
                targets: player,
                alpha: 0.3,
                duration: 400,
                ease: 'Power2'
            });

            // Set player's stealth state
            player.setStealthed(true);
        }
    }

    protected onDeactivate(): void {
        const player = this.scene.player;
        if (player) {
            // Restore player visibility
            this.scene.tweens.add({
                targets: player,
                alpha: 1,
                duration: 400,
                ease: 'Power2'
            });

            // Remove player's stealth state
            player.setStealthed(false);
        }
    }
}
