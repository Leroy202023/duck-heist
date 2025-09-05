export interface GameObject {
    id: string;
    type: string;
    x: number;
    y: number;
    active: boolean;
}

export interface PlayerData extends GameObject {
    health: number;
    coins: number;
    inventory: InventoryItem[];
    powerUps: PowerUp[];
}

export interface InventoryItem {
    id: string;
    name: string;
    type: string;
    quantity: number;
    effects?: any;
}

export interface PowerUp {
    id: string;
    type: string;
    duration: number;
    active: boolean;
    effect: () => void;
}

export interface Level {
    id: string;
    name: string;
    difficulty: string;
    requiredScore: number;
    enemies: GameObject[];
    collectibles: GameObject[];
    obstacles: GameObject[];
}

export interface GameState {
    currentLevel: Level;
    player: PlayerData;
    score: number;
    timeElapsed: number;
    isPaused: boolean;
}
