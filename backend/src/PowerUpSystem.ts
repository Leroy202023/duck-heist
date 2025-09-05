export enum PowerUpType {
    SPEED_BOOST = 'SPEED_BOOST',
    STEALTH = 'STEALTH',
    MAGNET = 'MAGNET',
    SHIELD = 'SHIELD',
    DOUBLE_SCORE = 'DOUBLE_SCORE'
}

export interface PowerUpEffect {
    type: PowerUpType;
    duration: number;
    multiplier: number;
    startTime?: number;
}

export class PowerUpSystem {
    private activePowerUps: Map<string, PowerUpEffect[]> = new Map();
    
    applyPowerUp(playerId: string, type: PowerUpType): void {
        const effect = this.createPowerUpEffect(type);
        const playerPowerUps = this.activePowerUps.get(playerId) || [];
        
        // Remove existing power-up of same type if present
        const filtered = playerPowerUps.filter(p => p.type !== type);
        filtered.push({ ...effect, startTime: Date.now() });
        
        this.activePowerUps.set(playerId, filtered);
    }

    private createPowerUpEffect(type: PowerUpType): PowerUpEffect {
        switch (type) {
            case PowerUpType.SPEED_BOOST:
                return { type, duration: 10000, multiplier: 1.5 };
            case PowerUpType.STEALTH:
                return { type, duration: 5000, multiplier: 1 };
            case PowerUpType.MAGNET:
                return { type, duration: 8000, multiplier: 2 };
            case PowerUpType.SHIELD:
                return { type, duration: 15000, multiplier: 1 };
            case PowerUpType.DOUBLE_SCORE:
                return { type, duration: 12000, multiplier: 2 };
        }
    }

    getActivePowerUps(playerId: string): PowerUpEffect[] {
        const now = Date.now();
        const powerUps = this.activePowerUps.get(playerId) || [];
        
        // Filter out expired power-ups
        const active = powerUps.filter(powerUp => {
            return powerUp.startTime && (now - powerUp.startTime < powerUp.duration);
        });
        
        this.activePowerUps.set(playerId, active);
        return active;
    }

    hasPowerUp(playerId: string, type: PowerUpType): boolean {
        return this.getActivePowerUps(playerId).some(p => p.type === type);
    }

    getPowerUpMultiplier(playerId: string, type: PowerUpType): number {
        const powerUp = this.getActivePowerUps(playerId).find(p => p.type === type);
        return powerUp ? powerUp.multiplier : 1;
    }

    addPowerUp(powerUp: { id: string, type: string, duration: number, multiplier: number }): void {
        const effect: PowerUpEffect = {
            type: powerUp.type as PowerUpType,
            duration: powerUp.duration,
            multiplier: powerUp.multiplier
        };
        this.activePowerUps.set(powerUp.id, [effect]);
    }

    getPowerUp(id: string): PowerUpEffect | undefined {
        const powerUps = this.activePowerUps.get(id);
        return powerUps?.[0];
    }

    removeAllPowerUps(playerId: string): void {
        this.activePowerUps.delete(playerId);
    }

    update(): void {
        const now = Date.now();
        
        // Update all players' power-ups
        for (const [playerId, powerUps] of this.activePowerUps.entries()) {
            // Filter out expired power-ups
            const active = powerUps.filter(powerUp => {
                return powerUp.startTime && (now - powerUp.startTime < powerUp.duration);
            });
            
            if (active.length === 0) {
                this.activePowerUps.delete(playerId);
            } else {
                this.activePowerUps.set(playerId, active);
            }
        }
    }
}
