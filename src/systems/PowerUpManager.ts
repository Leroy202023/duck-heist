import { PowerUpType } from '../types/PowerUpType';
import { PowerUpEffect } from '../types/PowerUpEffect';
import { Scene } from 'phaser';

export class PowerUpManager {
    private powerUps: Map<string, PowerUpEffect>;
    private scene: Scene;

    constructor(scene: Scene) {
        this.powerUps = new Map();
        this.scene = scene;
    }

    addPowerUp(id: string, type: PowerUpType, duration: number): void {
        this.powerUps.set(id, {
            type,
            duration,
            startTime: Date.now()
        });
    }

    hasPowerUp(id: string, type?: PowerUpType): boolean {
        const powerUp = this.powerUps.get(id);
        if (!powerUp) return false;
        if (powerUp.type !== type) return false;
        return (Date.now() - powerUp.startTime) < powerUp.duration;
    }

    getPowerUp(id: string): PowerUpEffect | undefined {
        return this.powerUps.get(id);
    }

    removePowerUp(id: string): void {
        this.powerUps.delete(id);
    }

    update(): void {
        const now = Date.now();
        for (const [id, powerUp] of this.powerUps.entries()) {
            if (now - powerUp.startTime >= powerUp.duration) {
                this.removePowerUp(id);
            }
        }
    }
}
