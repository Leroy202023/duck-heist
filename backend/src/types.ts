export interface Vector2D {
    x: number;
    y: number;
}

export interface GameItem {
    id: string;
    type: string;
    position: Vector2D;
    value: number;
}

export interface PowerUp {
    id: string;
    type: string;
    duration: number;
    multiplier: number;
    startTime?: number;
}

export interface Player {
    id: string;
    name: string;
    position: Vector2D;
    health: number;
    score: number;
    powerUps: PowerUp[];
    inventory: GameItem[];
    team?: string;
    queueJoinTime?: number;
    playTime?: number;
    lastUpdate?: number;
}

export interface GameState {
    players: Map<string, Player>;
    items: Map<string, GameItem>;
    powerUps: Map<string, PowerUp[]>;
    npcs: Map<string, NPC>;
    
    // Methods
    assignTeam(playerId: string, teamId: string): void;
    emitToPlayer(playerId: string, event: string, data: any): void;
    getPlayers(): Player[];
    createMatchGame(config: any): { matchId: string };
    getMatchScores(matchId: string): { [key: string]: number };
}

export interface NPC {
    id: string;
    type: string;
    position: Vector2D;
    state: string;
    targetId?: string;
}
