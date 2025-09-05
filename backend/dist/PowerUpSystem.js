"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PowerUpSystem = exports.PowerUpType = void 0;
var PowerUpType;
(function (PowerUpType) {
    PowerUpType["SPEED_BOOST"] = "SPEED_BOOST";
    PowerUpType["STEALTH"] = "STEALTH";
    PowerUpType["MAGNET"] = "MAGNET";
    PowerUpType["SHIELD"] = "SHIELD";
    PowerUpType["DOUBLE_SCORE"] = "DOUBLE_SCORE";
})(PowerUpType || (exports.PowerUpType = PowerUpType = {}));
class PowerUpSystem {
    constructor() {
        this.activePowerUps = new Map();
    }
    applyPowerUp(playerId, type) {
        const effect = this.createPowerUpEffect(type);
        const playerPowerUps = this.activePowerUps.get(playerId) || [];
        // Remove existing power-up of same type if present
        const filtered = playerPowerUps.filter(p => p.type !== type);
        filtered.push({ ...effect, startTime: Date.now() });
        this.activePowerUps.set(playerId, filtered);
    }
    createPowerUpEffect(type) {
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
    getActivePowerUps(playerId) {
        const now = Date.now();
        const powerUps = this.activePowerUps.get(playerId) || [];
        // Filter out expired power-ups
        const active = powerUps.filter(powerUp => {
            return powerUp.startTime && (now - powerUp.startTime < powerUp.duration);
        });
        this.activePowerUps.set(playerId, active);
        return active;
    }
    hasPowerUp(playerId, type) {
        return this.getActivePowerUps(playerId).some(p => p.type === type);
    }
    getPowerUpMultiplier(playerId, type) {
        const powerUp = this.getActivePowerUps(playerId).find(p => p.type === type);
        return powerUp ? powerUp.multiplier : 1;
    }
    removeAllPowerUps(playerId) {
        this.activePowerUps.delete(playerId);
    }
}
exports.PowerUpSystem = PowerUpSystem;
