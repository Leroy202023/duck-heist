export interface PowerUpConfig {
    type: PowerUpType;
    duration: number;
    strength?: number;
    effectStrength?: number;
    sprite?: string;
    scale?: number;
}

import { PowerUpType } from './PowerUpType';
