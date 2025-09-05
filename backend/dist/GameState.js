"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameState = void 0;
class GameState {
    constructor() {
        this.players = new Map();
        this.items = new Map();
        this.gameRules = new GameRules();
    }
    addPlayer(playerId, position) {
        this.players.set(playerId, {
            id: playerId,
            position,
            inventory: [],
            score: 0,
            lastUpdate: Date.now()
        });
    }
    removePlayer(playerId) {
        this.players.delete(playerId);
    }
    updatePlayerPosition(playerId, position) {
        const player = this.players.get(playerId);
        if (player) {
            player.position = position;
            player.lastUpdate = Date.now();
        }
    }
    addItem(item) {
        this.items.set(item.id, item);
    }
    removeItem(itemId) {
        this.items.delete(itemId);
    }
    collectItem(playerId, itemId) {
        const player = this.players.get(playerId);
        const item = this.items.get(itemId);
        if (player && item) {
            if (this.gameRules.canCollectItem(player, item)) {
                player.inventory.push(item);
                player.score += item.value;
                this.items.delete(itemId);
                return true;
            }
        }
        return false;
    }
    getState() {
        return {
            players: Array.from(this.players.values()),
            items: Array.from(this.items.values()),
            timestamp: Date.now()
        };
    }
    synchronize(snapshot) {
        this.players.clear();
        snapshot.players.forEach(player => {
            this.players.set(player.id, player);
        });
        this.items.clear();
        snapshot.items.forEach(item => {
            this.items.set(item.id, item);
        });
    }
}
exports.GameState = GameState;
class GameRules {
    canCollectItem(player, item) {
        // Implement game rules for item collection
        return true;
    }
}
