export class GameState {
    private players: Map<string, PlayerState>;
    private items: Map<string, ItemState>;
    private gameRules: GameRules;

    constructor() {
        this.players = new Map();
        this.items = new Map();
        this.gameRules = new GameRules();
    }

    addPlayer(playerId: string, position: Vector2D): void {
        this.players.set(playerId, {
            id: playerId,
            position,
            inventory: [],
            score: 0,
            lastUpdate: Date.now()
        });
    }

    removePlayer(playerId: string): void {
        this.players.delete(playerId);
    }

    updatePlayerPosition(playerId: string, position: Vector2D): void {
        const player = this.players.get(playerId);
        if (player) {
            player.position = position;
            player.lastUpdate = Date.now();
        }
    }

    addItem(item: ItemState): void {
        this.items.set(item.id, item);
    }

    removeItem(itemId: string): void {
        this.items.delete(itemId);
    }

    collectItem(playerId: string, itemId: string): boolean {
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

    getState(): GameStateSnapshot {
        return {
            players: Array.from(this.players.values()),
            items: Array.from(this.items.values()),
            timestamp: Date.now()
        };
    }

    synchronize(snapshot: GameStateSnapshot): void {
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

interface Vector2D {
    x: number;
    y: number;
}

interface PlayerState {
    id: string;
    position: Vector2D;
    inventory: ItemState[];
    score: number;
    lastUpdate: number;
}

interface ItemState {
    id: string;
    type: string;
    position: Vector2D;
    value: number;
}

interface GameStateSnapshot {
    players: PlayerState[];
    items: ItemState[];
    timestamp: number;
}

class GameRules {
    canCollectItem(player: PlayerState, item: ItemState): boolean {
        // Implement game rules for item collection
        return true;
    }
}
