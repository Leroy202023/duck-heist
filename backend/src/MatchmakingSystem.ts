import { Player, GameState } from './types';

interface MatchmakingQueue {
    players: Player[];
    minPlayers: number;
    maxPlayers: number;
    skillRange: number;
    timeout: number;
}

export class MatchmakingSystem {
    private queues: Map<string, MatchmakingQueue> = new Map();
    private playerQueues: Map<string, string> = new Map();
    private checkInterval: number = 1000; // Check every second

    constructor(private gameState: GameState) {
        this.initializeQueues();
        this.startMatchmaking();
    }

    private initializeQueues(): void {
        // Casual queue
        this.queues.set('casual', {
            players: [],
            minPlayers: 2,
            maxPlayers: 8,
            skillRange: 500,
            timeout: 30000
        });

        // Competitive queue
        this.queues.set('competitive', {
            players: [],
            minPlayers: 4,
            maxPlayers: 8,
            skillRange: 200,
            timeout: 60000
        });

        // Team queue
        this.queues.set('team', {
            players: [],
            minPlayers: 6,
            maxPlayers: 12,
            skillRange: 300,
            timeout: 45000
        });
    }

    public addToQueue(player: Player, queueType: string): boolean {
        const queue = this.queues.get(queueType);
        if (!queue) return false;

        // Remove from any existing queue
        this.removeFromQueue(player.id);

        // Add to new queue
        queue.players.push(player);
        this.playerQueues.set(player.id, queueType);
        
        return true;
    }

    public removeFromQueue(playerId: string): void {
        const queueType = this.playerQueues.get(playerId);
        if (queueType) {
            const queue = this.queues.get(queueType);
            if (queue) {
                queue.players = queue.players.filter(p => p.id !== playerId);
            }
            this.playerQueues.delete(playerId);
        }
    }

    private startMatchmaking(): void {
        setInterval(() => {
            this.checkQueues();
        }, this.checkInterval);
    }

    private checkQueues(): void {
        for (const [queueType, queue] of this.queues.entries()) {
            this.processQueue(queueType, queue);
        }
    }

    private processQueue(queueType: string, queue: MatchmakingQueue): void {
        if (queue.players.length < queue.minPlayers) return;

        // Sort players by skill rating
        queue.players.sort((a, b) => this.getPlayerSkill(b) - this.getPlayerSkill(a));

        // Try to create matches
        let i = 0;
        while (i < queue.players.length) {
            const potentialPlayers = this.findMatchablePlayers(
                queue.players[i],
                queue.players.slice(i + 1),
                queue
            );

            if (potentialPlayers.length >= queue.minPlayers - 1) {
                // We have enough players for a match
                const matchPlayers = [queue.players[i], ...potentialPlayers.slice(0, queue.maxPlayers - 1)];
                this.createMatch(matchPlayers, queueType);
                
                // Remove matched players from queue
                matchPlayers.forEach(p => this.removeFromQueue(p.id));
                
                // Update index
                i += matchPlayers.length;
            } else {
                i++;
            }
        }

        // Check for timeouts
        const now = Date.now();
        queue.players = queue.players.filter(player => {
            const timeInQueue = now - (player.queueJoinTime || now);
            if (timeInQueue > queue.timeout) {
                // Notify player about queue timeout
                this.notifyQueueTimeout(player.id);
                return false;
            }
            return true;
        });
    }

    private findMatchablePlayers(
        player: Player,
        candidates: Player[],
        queue: MatchmakingQueue
    ): Player[] {
        const playerSkill = this.getPlayerSkill(player);
        
        return candidates.filter(candidate => {
            const skillDiff = Math.abs(playerSkill - this.getPlayerSkill(candidate));
            return skillDiff <= queue.skillRange;
        });
    }

    private getPlayerSkill(player: Player): number {
        // Calculate skill based on player stats
        return player.score / Math.max(1, player.playTime || 1);
    }

    private createMatch(players: Player[], queueType: string): void {
        // Create teams if needed
        if (queueType === 'team') {
            this.createBalancedTeams(players);
        }

        // Notify players and start the match
        this.notifyMatchFound(players);
    }

    private createBalancedTeams(players: Player[]): void {
        // Sort players by skill
        players.sort((a, b) => this.getPlayerSkill(b) - this.getPlayerSkill(a));

        // Split into teams (alternating to balance skills)
        const team1: Player[] = [];
        const team2: Player[] = [];
        
        players.forEach((player, index) => {
            if (index % 2 === 0) {
                team1.push(player);
            } else {
                team2.push(player);
            }
        });

        // Assign teams
        team1.forEach(player => this.gameState.assignTeam(player.id, 'team1'));
        team2.forEach(player => this.gameState.assignTeam(player.id, 'team2'));
    }

    private notifyMatchFound(players: Player[]): void {
        // Emit match found event to all players
        players.forEach(player => {
            this.gameState.emitToPlayer(player.id, 'matchFound', {
                matchId: `match_${Date.now()}`,
                players: players.map(p => ({
                    id: p.id,
                    name: p.name,
                    team: p.team
                }))
            });
        });
    }

    private notifyQueueTimeout(playerId: string): void {
        this.gameState.emitToPlayer(playerId, 'queueTimeout', {
            message: 'Match could not be found in time. Please try again.'
        });
    }
}
