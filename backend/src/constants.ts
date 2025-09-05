export enum NPCType {
    GUARD = "GUARD",
    CIVILIAN = "CIVILIAN",
    SECURITY = "SECURITY"
}

export enum NPCState {
    IDLE = "IDLE",
    PATROLLING = "PATROLLING",
    PURSUING = "PURSUING",
    INVESTIGATING = "INVESTIGATING"
}

export enum PowerUpType {
    SPEED_BOOST = 'SPEED_BOOST',
    STEALTH = 'STEALTH',
    MAGNET = 'MAGNET',
    SHIELD = 'SHIELD',
    DOUBLE_SCORE = 'DOUBLE_SCORE'
}

export type NPCTypeString = typeof NPCType[keyof typeof NPCType];
export type NPCStateString = typeof NPCState[keyof typeof NPCState];
export type PowerUpTypeString = typeof PowerUpType[keyof typeof PowerUpType];
