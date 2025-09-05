import { Scene } from 'phaser';
import { MiniGame, MiniGameConfig, MiniGameResult } from './MiniGame';
import { GameScene } from '../types/GameScene';

export class LockPickingGame extends Scene implements MiniGame {
    private lockRotation: number = 0;
    private targetRotation: number = 0;
    private lockPick?: Phaser.GameObjects.Image;
    private lock?: Phaser.GameObjects.Container;
    private successZone: number = 10; // degrees
    private isRotating: boolean = false;
    private config!: MiniGameConfig;
    private timeLeft: number = 0;
    private parentScene: GameScene;

    constructor(parentScene: GameScene) {
        super({ key: 'LockPickingGame' });
        this.parentScene = parentScene;
    }

    init(config: MiniGameConfig): void {
        this.config = config;
        this.timeLeft = config.timeLimit || 30;
        this.targetRotation = Phaser.Math.Between(0, 360);
        this.successZone = config.difficulty <= 0.33 ? 20 : 
                          config.difficulty <= 0.66 ? 15 : 10;
    }

    start(): void {
        this.scene.start('LockPickingGame');
    }

    create(): void {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        // Create lock container
        this.lock = this.add.container(centerX, centerY);
        
        // Create lock background
        const lockBg = this.add.circle(0, 0, 100, 0x333333);
        this.lock.add(lockBg);

        // Create target zone indicator
        const targetZone = this.add.arc(0, 0, 90, 
            Phaser.Math.DegToRad(this.targetRotation - this.successZone/2),
            Phaser.Math.DegToRad(this.targetRotation + this.successZone/2),
            false, 0x00ff00, 0.3);
        this.lock.add(targetZone);

        // Create lockpick
        this.lockPick = this.add.image(0, -80, 'lockpick');
        if (this.lockPick) {
            this.lock.add(this.lockPick);
        }

        // Set depth for UI elements
        this.lock.setDepth(102);

        // Add input handling
        this.input.on('pointerdown', this.startRotating, this);
        this.input.on('pointerup', this.stopRotating, this);
        this.input.on('pointermove', this.updateRotation, this);

        // Add instructions text
        const instructions = this.add.text(centerX, centerY + 150,
            'Click and drag to rotate the lockpick\nFind the sweet spot!', {
                fontSize: '24px',
                color: '#ffffff',
                align: 'center'
            }).setOrigin(0.5);
        instructions.setDepth(102);
    }

    // Handles both Scene's and MiniGame's update requirements
    update(time: number | undefined = undefined, delta: number = 0): void {
        // Add subtle floating animation to the target zone
        if (this.lock) {
            this.lock.setScale(1 + Math.sin(this.time.now / 500) * 0.02);
        }
    }

    end(): MiniGameResult {
        return {
            success: false,
            score: 0,
            timeTaken: this.config.timeLimit! - this.timeLeft,
            perfect: false
        };
    }

    private startRotating(): void {
        this.isRotating = true;
    }

    private stopRotating(): void {
        this.isRotating = false;
        this.checkSuccess();
    }

    private updateRotation(pointer: Phaser.Input.Pointer): void {
        if (!this.isRotating || !this.lock || !this.lockPick) return;

        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        // Calculate angle between pointer and center
        const angle = Phaser.Math.Angle.Between(
            centerX, centerY,
            pointer.x, pointer.y
        );

        // Convert angle to degrees
        this.lockRotation = Phaser.Math.RadToDeg(angle) + 90;
        
        // Update lockpick rotation
        this.lockPick.setRotation(Phaser.Math.DegToRad(this.lockRotation));
    }

    private checkSuccess(): void {
        const difference = Math.abs(this.lockRotation - this.targetRotation) % 360;
        const success = difference <= this.successZone || (360 - difference) <= this.successZone;

        if (success) {
            this.playSuccessAnimation();
        } else {
            this.playFailureAnimation();
        }
    }

    private playSuccessAnimation(): void {
        if (!this.lock) return;

        // Flash effect
        this.cameras.main.flash(500, 0, 255, 0);

        // Scale animation
        this.tweens.add({
            targets: this.lock,
            scale: 1.2,
            duration: 200,
            yoyo: true,
            onComplete: () => {
                // Return to parent scene with success result
                this.scene.start(this.parentScene.scene.key, {
                    miniGameResult: {
                        success: true,
                        score: 100,
                        timeTaken: this.config.timeLimit! - this.timeLeft,
                        perfect: Math.abs(this.lockRotation - this.targetRotation) < 2
                    }
                });
            }
        });
    }

    private playFailureAnimation(): void {
        if (!this.lock) return;

        // Shake effect
        this.cameras.main.shake(200, 0.02);

        // Red flash
        this.cameras.main.flash(200, 255, 0, 0);

        // Reset rotation with a spring effect
        this.tweens.add({
            targets: this.lockPick,
            rotation: 0,
            duration: 400,
            ease: 'Back.easeOut'
        });
    }
}
