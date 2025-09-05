import { NPC, NPCConfig } from './NPC';
import { GameScene } from '../types/GameScene';

export class GuardNPC extends NPC {
    private whistleCooldown: number = 0;
    private whistleRange: number = 400;
    private hasFlashlight: boolean = false;
    private flashlight?: Phaser.GameObjects.Graphics;
    private isSearching: boolean = false;
    private searchAngle: number = 0;

    constructor(scene: Phaser.Scene, x: number, y: number, hasFlashlight: boolean = false) {
        const config: NPCConfig = {
            patrolSpeed: 100,
            chaseSpeed: 180,
            detectionRadius: hasFlashlight ? 400 : 250,
            fieldOfView: hasFlashlight ? 90 : 120,
            alertDuration: 8000,
            isAggressive: false
        };

        super(scene, x, y, 'guard', config);

        this.hasFlashlight = hasFlashlight;
        if (hasFlashlight) {
            this.createFlashlight();
        }

        // Set up animations
        this.createAnimations();
    }

    private createAnimations(): void {
        // Idle animation
        this.scene.anims.create({
            key: 'guard_idle',
            frames: this.scene.anims.generateFrameNumbers('guard', { start: 0, end: 3 }),
            frameRate: 6,
            repeat: -1
        });

        // Walk animation
        this.scene.anims.create({
            key: 'guard_walk',
            frames: this.scene.anims.generateFrameNumbers('guard', { start: 4, end: 7 }),
            frameRate: 10,
            repeat: -1
        });

        // Search animation
        this.scene.anims.create({
            key: 'guard_search',
            frames: this.scene.anims.generateFrameNumbers('guard', { start: 8, end: 11 }),
            frameRate: 8,
            repeat: -1
        });
    }

    private createFlashlight(): void {
        this.flashlight = this.scene.add.graphics();
        this.flashlight.setDepth(this.depth - 1);
    }

    private updateFlashlight(): void {
        if (!this.hasFlashlight || !this.flashlight) return;

        this.flashlight.clear();

        // Create flashlight beam effect
        const beamAngle = this.flipX ? Math.PI : 0;
        const beamWidth = Math.PI / 4; // 45 degrees
        const startAngle = beamAngle - beamWidth / 2;
        const endAngle = beamAngle + beamWidth / 2;

        // Create gradient effect
        const points = 8;
        for (let i = 0; i < points; i++) {
            const alpha = 0.15 - (i * 0.02);
            const radius = 300 - (i * 20);

            this.flashlight.lineStyle(1, 0xffff00, 0);
            this.flashlight.fillStyle(0xffff00, alpha);
            this.flashlight.beginPath();
            this.flashlight.moveTo(this.x, this.y);
            this.flashlight.arc(this.x, this.y, radius, startAngle, endAngle);
            this.flashlight.closePath();
            this.flashlight.fill();
        }
    }

    public update(time: number, delta: number): void {
        super.update(time, delta);

        // Update flashlight position
        if (this.hasFlashlight) {
            this.updateFlashlight();
        }

        // Update whistle cooldown
        if (this.whistleCooldown > 0) {
            this.whistleCooldown -= delta;
        }

        // Update animations based on state
        const body = this.body as Phaser.Physics.Arcade.Body;
        const isMoving = Math.abs(body.velocity.x) > 10 || Math.abs(body.velocity.y) > 10;

        if (this.isSearching) {
            this.play('guard_search', true);
            
            // Rotate search angle
            this.searchAngle += delta * 0.003;
            if (this.searchAngle >= Math.PI * 2) {
                this.searchAngle = 0;
                this.isSearching = false;
            }
            
            this.setFlipX(Math.cos(this.searchAngle) < 0);
        } else {
            this.play(isMoving ? 'guard_walk' : 'guard_idle', true);
        }

        // Check if should whistle
        if (this.target && this.whistleCooldown <= 0) {
            const distance = Phaser.Math.Distance.Between(
                this.x, this.y,
                this.target.x, this.target.y
            );

            if (distance <= this.whistleRange) {
                this.whistle();
            }
        }
    }

    protected onTargetSpotted(): void {
        if (!this.isSearching) {
            super.onTargetSpotted();
        }
    }

    private whistle(): void {
        this.whistleCooldown = 5000; // 5 seconds between whistles
        this.startSearching();

        // Create whistle effect
        const whistleEffect = this.scene.add.circle(this.x, this.y, 10, 0x00ff00, 0.5);
        this.scene.tweens.add({
            targets: whistleEffect,
            scale: 15,
            alpha: 0,
            duration: 1500,
            onComplete: () => {
                whistleEffect.destroy();
            }
        });

        // Alert nearby NPCs
        this.alertNearbyNPCs();
    }

    private startSearching(): void {
        this.isSearching = true;
        this.searchAngle = 0;
    }

    private alertNearbyNPCs(): void {
        const scene = this.scene as GameScene;
        if (scene.npcManager) {
            scene.npcManager.alertNPCsInRadius(this, this.whistleRange);
        }
    }

    public destroy(): void {
        if (this.flashlight) {
            this.flashlight.destroy();
        }
        super.destroy();
    }
}
