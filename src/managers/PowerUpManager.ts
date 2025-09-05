import { PowerUp, PowerUpType } from '../entities/PowerUp';
import { SpeedQuackPowerUp } from '../entities/powerups/SpeedQuackPowerUp';
import { StealthFeathersPowerUp } from '../entities/powerups/StealthFeathersPowerUp';
import { SnoozeBombPowerUp } from '../entities/powerups/SnoozeBombPowerUp';
import { GameScene } from '../types/GameScene';

export class PowerUpManager {
    private scene: GameScene;
    private powerUps: Map<PowerUpType, PowerUp> = new Map();

    constructor(scene: GameScene) {
        this.scene = scene;
    }

    public createPowerUp(type: PowerUpType, x: number, y: number): PowerUp {
        let powerUp: PowerUp;

        switch (type) {
            case PowerUpType.SPEED_QUACK:
                powerUp = new SpeedQuackPowerUp(this.scene, x, y);
                break;
            case PowerUpType.STEALTH_FEATHERS:
                powerUp = new StealthFeathersPowerUp(this.scene, x, y);
                break;
            case PowerUpType.SNOOZE_BOMB:
                powerUp = new SnoozeBombPowerUp(this.scene, x, y);
                break;
            default:
                throw new Error(`Unknown power-up type: ${type}`);
        }

        this.powerUps.set(type, powerUp);
        return powerUp;
    }

    public activatePowerUp(type: PowerUpType): boolean {
        const powerUp = this.powerUps.get(type);
        if (!powerUp) return false;
        return powerUp.activate();
    }

    public deactivatePowerUp(type: PowerUpType): void {
        const powerUp = this.powerUps.get(type);
        if (powerUp) {
            powerUp.deactivate();
        }
    }

    public getPowerUp(type: PowerUpType): PowerUp | undefined {
        return this.powerUps.get(type);
    }

    public update(time: number, delta: number): void {
        this.powerUps.forEach(powerUp => {
            powerUp.update(time, delta);
        });
    }

    public clear(): void {
        this.powerUps.clear();
    }

    public hasPowerUp(type: PowerUpType): boolean {
        const powerUp = this.powerUps.get(type);
        return powerUp !== undefined && powerUp.active;
    }

    public addPowerUp(type: PowerUpType): void {
        if (!this.powerUps.has(type)) {
            this.createPowerUp(type, 0, 0); // Position doesn't matter for inventory
        }
    }
}
