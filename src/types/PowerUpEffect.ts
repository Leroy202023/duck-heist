import { PowerUpType } from './PowerUpType';

export interface PowerUpEffect {
    type: PowerUpType;
    duration: number;
    startTime: number;
}
