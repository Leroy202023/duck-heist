import { Scene } from 'phaser';

export class Collectible extends Phaser.Physics.Arcade.Sprite {
    private difficulty: number;
    
    constructor(scene: Scene, x: number, y: number, texture: string) {
        super(scene, x, y, texture);
        scene.add.existing(this);
        scene.physics.add.existing(this, true); // true for static physics body
        this.difficulty = Math.random(); // Random difficulty between 0 and 1
    }

    getDifficulty(): number {
        return this.difficulty;
    }

    collect(): void {
        // Handle collection animation/effects
        this.destroy();
    }
}
