import { GameState, Vector2D, GameItem, PowerUp } from './types';
import { AIController } from './AIController';
import { PowerUpSystem } from './PowerUpSystem';
import { TeamSystem } from './TeamSystem';

export class AutoGameManager {
    private gameState: GameState;
    private aiController: AIController;
    private powerUpSystem: PowerUpSystem;
    private teamSystem: TeamSystem;
    
    // Game balance settings
    private settings = {
        maxPlayersPerTeam: 4,
        itemSpawnRate: 0.1,        // Items per second
        powerUpSpawnRate: 0.05,    // Power-ups per second
        npcSpawnRate: 0.02,        // NPCs per second
        maxItems: 50,
        maxNPCs: 20,
        mapBounds: {
            minX: -1000,
            maxX: 1000,
            minY: -1000,
            maxY: 1000
        }
    };

    constructor(
        gameState: GameState,
        aiController: AIController,
        powerUpSystem: PowerUpSystem,
        teamSystem: TeamSystem
    ) {
        this.gameState = gameState;
        this.aiController = aiController;
        this.powerUpSystem = powerUpSystem;
        this.teamSystem = teamSystem;

        this.startGameLoop();
    }

    private startGameLoop(): void {
        // Main game loop - runs every 100ms
        setInterval(() => {
            this.update();
        }, 100);

        // Slower updates - runs every second
        setInterval(() => {
            this.slowUpdate();
        }, 1000);
    }

    private update(): void {
        this.balanceTeams();
        this.cleanupDisconnectedPlayers();
        this.updateScores();
        this.checkCollisions();
    }

    private slowUpdate(): void {
        this.spawnItems();
        this.spawnPowerUps();
        this.manageNPCs();
        this.balanceGameDifficulty();
    }

    private balanceTeams(): void {
        const teams = this.teamSystem.getTeamScores();
        
        // Check for team size imbalance
        const teamSizes = teams.map(t => t.players.length);
        const maxSize = Math.max(...teamSizes);
        const minSize = Math.min(...teamSizes);

        if (maxSize - minSize > 1) {
            // Find smallest team
            const smallestTeam = teams.find(t => t.players.length === minSize);
            const largestTeam = teams.find(t => t.players.length === maxSize);

            if (smallestTeam && largestTeam) {
                // Move a random player from largest to smallest team
                const playerToMove = largestTeam.players[
                    Math.floor(Math.random() * largestTeam.players.length)
                ];
                this.teamSystem.addPlayerToTeam(playerToMove, smallestTeam.teamId);
            }
        }
    }

    private cleanupDisconnectedPlayers(): void {
        const now = Date.now();
        for (const [playerId, player] of this.gameState.players) {
            if (player.lastUpdate && now - player.lastUpdate > 30000) { // 30 seconds timeout
                this.gameState.players.delete(playerId);
                this.teamSystem.removePlayerFromTeam(playerId);
            }
        }
    }

    private updateScores(): void {
        // Update team scores based on individual player scores
        for (const [playerId, player] of this.gameState.players) {
            const team = this.teamSystem.getPlayerTeam(playerId);
            if (team) {
                this.teamSystem.updateTeamScore(team.id, player.score);
            }
        }
    }

    private checkCollisions(): void {
        // Check player-item collisions
        for (const [playerId, player] of this.gameState.players) {
            for (const [itemId, item] of this.gameState.items) {
                if (this.isColliding(player.position, item.position)) {
                    this.handleItemCollection(player, item);
                }
            }
        }
    }

    private spawnItems(): void {
        if (this.gameState.items.size < this.settings.maxItems &&
            Math.random() < this.settings.itemSpawnRate) {
            
            const position = this.getRandomPosition();
            const item: GameItem = {
                id: `item_${Date.now()}_${Math.random()}`,
                type: this.getRandomItemType(),
                position,
                value: Math.floor(Math.random() * 100) + 50
            };
            
            this.gameState.items.set(item.id, item);
        }
    }

    private spawnPowerUps(): void {
        if (Math.random() < this.settings.powerUpSpawnRate) {
            const position = this.getRandomPosition();
            const powerUp: PowerUp = {
                id: `powerup_${Date.now()}_${Math.random()}`,
                type: this.getRandomPowerUpType(),
                duration: 10000,
                multiplier: 2
            };
            
            const item: GameItem = {
                id: powerUp.id,
                type: 'POWER_UP',
                position,
                value: 0
            };
            
            this.gameState.items.set(item.id, item);
            this.powerUpSystem.addPowerUp(powerUp);
        }
    }

    private manageNPCs(): void {
        // Spawn or remove NPCs based on player count
        const playerCount = this.gameState.players.size;
        const currentNPCs = this.gameState.npcs.size;
        const targetNPCs = Math.min(
            this.settings.maxNPCs,
            Math.floor(playerCount * 1.5)
        );

        if (currentNPCs < targetNPCs && Math.random() < this.settings.npcSpawnRate) {
            // Spawn new NPC
            const position = this.getRandomPosition();
            const npcId = `npc_${Date.now()}_${Math.random()}`;
            this.aiController.addNPC(npcId, this.getRandomNPCType(), position);
        } else if (currentNPCs > targetNPCs) {
            // Remove random NPC
            const npcs = Array.from(this.gameState.npcs.keys());
            const randomNPC = npcs[Math.floor(Math.random() * npcs.length)];
            this.aiController.removeNPC(randomNPC);
        }
    }

    private balanceGameDifficulty(): void {
        const playerCount = this.gameState.players.size;
        const averageScore = this.calculateAverageScore();

        // Adjust spawn rates based on player count and average score
        this.settings.itemSpawnRate = 0.1 * (1 + playerCount * 0.1);
        this.settings.powerUpSpawnRate = 0.05 * (1 + playerCount * 0.05);
        
        // Adjust NPC difficulty
        if (averageScore > 1000) {
            this.settings.npcSpawnRate *= 1.2;
        } else if (averageScore < 200) {
            this.settings.npcSpawnRate *= 0.8;
        }
    }

    private calculateAverageScore(): number {
        let total = 0;
        let count = 0;
        for (const player of this.gameState.players.values()) {
            total += player.score;
            count++;
        }
        return count > 0 ? total / count : 0;
    }

    private isColliding(pos1: Vector2D, pos2: Vector2D): boolean {
        const dx = pos2.x - pos1.x;
        const dy = pos2.y - pos1.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < 30; // Collision radius
    }

    private handleItemCollection(player: any, item: GameItem): void {
        if (item.type === 'POWER_UP') {
            const powerUp = this.powerUpSystem.getPowerUp(item.id);
            if (powerUp) {
                this.powerUpSystem.applyPowerUp(player.id, powerUp.type);
            }
        } else {
            player.score += item.value;
        }
        this.gameState.items.delete(item.id);
    }

    private getRandomPosition(): Vector2D {
        return {
            x: Math.random() * (this.settings.mapBounds.maxX - this.settings.mapBounds.minX) + this.settings.mapBounds.minX,
            y: Math.random() * (this.settings.mapBounds.maxY - this.settings.mapBounds.minY) + this.settings.mapBounds.minY
        };
    }

    private getRandomItemType(): string {
        const types = ['COIN', 'GEM', 'TREASURE', 'SPECIAL'];
        return types[Math.floor(Math.random() * types.length)];
    }

    private getRandomPowerUpType(): string {
        const types = ['SPEED', 'SHIELD', 'DOUBLE_SCORE', 'MAGNET', 'STEALTH'];
        return types[Math.floor(Math.random() * types.length)];
    }

    private getRandomNPCType(): any {
        const types = ['GUARD', 'HELPER', 'WANDERER'];
        return types[Math.floor(Math.random() * types.length)];
    }
}
