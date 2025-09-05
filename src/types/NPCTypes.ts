export type NPCState = 'idle' | 'patrol' | 'alert' | 'chase' | 'sleep' | 'investigate';

export interface NPCConfig {
    initialState?: NPCState;
    speed?: number;
    detectionRadius?: number;
    chaseSpeed?: number;
    patrolPath?: { x: number; y: number }[];
    hasFlashlight?: boolean;
}
