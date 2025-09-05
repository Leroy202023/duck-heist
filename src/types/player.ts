import { Scene } from 'phaser';
import { GameScene } from './GameScene';

export class Player extends Phaser.Physics.Arcade.Sprite {
    public isDashAvailable: boolean = true;
    private dashSpeed: number = 400;
    private moveSpeed: number = 200;
    
    constructor(scene: GameScene, x: number, y: number) {
        super(scene, x, y, 'player');
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setCollideWorldBounds(true);
        
        // Set up animations
        scene.anims.create({
            key: 'idle',
            frames: scene.anims.generateFrameNumbers('player', { start: 0, end: 0 }),
            frameRate: 1,
            repeat: -1
        });

        scene.anims.create({
            key: 'walk',
            frames: scene.anims.generateFrameNumbers('player', { start: 1, end: 4 }),
            frameRate: 10,
            repeat: -1
        });

        this.play('idle');
    }

    move(movement: { x: number; y: number }) {
        const speed = this.isDashAvailable ? this.moveSpeed : this.moveSpeed * 0.5;
        this.setVelocity(movement.x * speed, movement.y * speed);

        if (movement.x !== 0 || movement.y !== 0) {
            this.play('walk', true);
            this.setFlipX(movement.x < 0);
        } else {
            this.play('idle', true);
        }
    }

    dash() {
        if (this.isDashAvailable) {
            const velocity = this.body?.velocity;
            if (velocity) {
                this.setVelocity(
                    velocity.x * this.dashSpeed,
                    velocity.y * this.dashSpeed
                );
            }

            this.isDashAvailable = false;
            this.scene.time.delayedCall(2000, () => {
                this.isDashAvailable = true;
            });
        }
    }

    update() {
        if (!this.body) return;
    }
}
