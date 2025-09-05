import { Types } from 'phaser';

export interface PlayerSprite extends Types.Physics.Arcade.SpriteWithDynamicBody {
    id: string;
}
