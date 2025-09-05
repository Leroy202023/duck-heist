import { NPC, NPCConfig } from './NPC';
import { GameScene } from '../types/GameScene';

export class DogNPC extends NPC {
    private barkCooldown: number = 0;
    private barkRange: number = 200;
    private barkDuration: number = 2000;
    private isBarking: boolean = false;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        const config: NPCConfig = {
            patrolSpeed: 150,
            chaseSpeed: 250,
            detectionRadius: 300,
            fieldOfView: 120,
            alertDuration: 5000,
            isAggressive: true
        };

        super(scene, x, y, 'dog', config);

        // Set up animations
        this.createAnimations();
    }

    private createAnimations(): void {
        // Idle animation
        this.scene.anims.create({
            key: 'dog_idle',
            frames: this.scene.anims.generateFrameNumbers('dog', { start: 0, end: 3 }),
            frameRate: 8,
            repeat: -1
        });

        // Walk animation
        this.scene.anims.create({
            key: 'dog_walk',
            frames: this.scene.anims.generateFrameNumbers('dog', { start: 4, end: 7 }),
            frameRate: 12,
            repeat: -1
        });

        // Bark animation
        this.scene.anims.create({
            key: 'dog_bark',
            frames: this.scene.anims.generateFrameNumbers('dog', { start: 8, end: 11 }),
            frameRate: 15,
            repeat: 0
        });
    }

    public update(time: number, delta: number): void {
        super.update(time, delta);

        // Update bark cooldown
        if (this.barkCooldown > 0) {
            this.barkCooldown -= delta;
        }

        // Update animations based on movement
        const body = this.body as Phaser.Physics.Arcade.Body;
        const isMoving = Math.abs(body.velocity.x) > 10 || Math.abs(body.velocity.y) > 10;

        if (!this.isBarking) {
            this.play(isMoving ? 'dog_walk' : 'dog_idle', true);
        }

        // Check if should bark
        if (this.target && !this.isBarking && this.barkCooldown <= 0) {
            const distance = Phaser.Math.Distance.Between(
                this.x, this.y,
                this.target.x, this.target.y
            );

            if (distance <= this.barkRange) {
                this.bark();
            }
        }
    }

    private bark(): void {
        this.isBarking = true;
        this.barkCooldown = 3000; // 3 seconds between barks

        // Play bark animation
        this.play('dog_bark', true).once('animationcomplete', () => {
            this.isBarking = false;
        });

        // Create bark effect
        const barkEffect = this.scene.add.circle(this.x, this.y, 5, 0xff0000, 0.5);
        this.scene.tweens.add({
            targets: barkEffect,
            scale: 20,
            alpha: 0,
            duration: 1000,
            onComplete: () => {
                barkEffect.destroy();
            }
        });

        // Alert nearby NPCs
        this.alertNearbyNPCs();
    }

    private alertNearbyNPCs(): void {
        const scene = this.scene as GameScene;
        if (scene.npcManager) {
            scene.npcManager.alertNPCsInRadius(this, this.barkRange);
        }
    }
}
