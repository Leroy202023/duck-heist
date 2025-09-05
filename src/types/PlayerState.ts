export const PlayerState = {
    NORMAL: 'normal',
    STEALTHED: 'stealthed',
    INVULNERABLE: 'invulnerable',
    POWERED_UP: 'powered_up',
    SWIMMING: 'swimming',
    DIVING: 'diving'
} as const;

export type PlayerStateType = typeof PlayerState[keyof typeof PlayerState];
