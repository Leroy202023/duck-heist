import { Scene } from 'phaser';
import { MiniGame, MiniGameConfig, MiniGameResult } from './MiniGame';
import { GameScene } from '../types/GameScene';

export class LockPickingGame extends Scene implements MiniGame {
    private lockRotation: number = 0;
    private targetRotation: number = 0;
    private lockPick?: Phaser.GameObjects.Container;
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

        // Set a darker background for atmosphere
        this.cameras.main.setBackgroundColor('#1a1a1a');

        // Create lock container
        this.lock = this.add.container(centerX, centerY);
        
        // Create metallic lock background with gradient effect
        const lockBg = this.add.graphics();
        // Outer dark ring
        lockBg.lineStyle(8, 0x222222);
        lockBg.strokeCircle(0, 0, 100);
        // Main lock body
        lockBg.fillStyle(0x4a4a4a);
        lockBg.fillCircle(0, 0, 95);
        // Inner metallic rings for detail
        lockBg.lineStyle(2, 0x666666);
        lockBg.strokeCircle(0, 0, 85);
        lockBg.strokeCircle(0, 0, 70);
        this.lock.add(lockBg);

        // Create target zone indicator with better visibility
        const targetZone = this.add.graphics();
        targetZone.lineStyle(4, 0xffcc00, 1); // Thicker golden line
        targetZone.beginPath();
        targetZone.arc(0, 0, 80, 
            Phaser.Math.DegToRad(this.targetRotation - this.successZone/2),
            Phaser.Math.DegToRad(this.targetRotation + this.successZone/2));
        targetZone.strokePath();
        // Add subtle glow to target zone
        targetZone.lineStyle(8, 0xffcc00, 0.2);
        targetZone.arc(0, 0, 80, 
            Phaser.Math.DegToRad(this.targetRotation - this.successZone/2),
            Phaser.Math.DegToRad(this.targetRotation + this.successZone/2));
        targetZone.strokePath();
        this.lock.add(targetZone);

        // Create lockpick with custom graphics
        const lockpickGraphics = this.add.graphics();
        // Main shaft
        lockpickGraphics.lineStyle(4, 0xcccccc);
        lockpickGraphics.beginPath();
        lockpickGraphics.moveTo(0, -30);
        lockpickGraphics.lineTo(0, -85);
        // Handle
        lockpickGraphics.lineStyle(6, 0x999999);
        lockpickGraphics.moveTo(-15, -25);
        lockpickGraphics.lineTo(15, -25);
        // Add metallic shine
        lockpickGraphics.lineStyle(2, 0xffffff, 0.5);
        lockpickGraphics.moveTo(0, -30);
        lockpickGraphics.lineTo(0, -85);

        this.lockPick = this.add.container(0, 0, [lockpickGraphics]);
        if (this.lockPick) {
            this.lock.add(this.lockPick);
        }

        // Add visual feedback indicator
        const feedbackCircle = this.add.circle(0, 0, 5, 0xffffff, 0.5);
        this.lock.add(feedbackCircle);

        // Set depth for UI elements
        this.lock.setDepth(102);

        // Add input handling with visual feedback
        this.input.on('pointerdown', this.startRotating, this);
        this.input.on('pointerup', this.stopRotating, this);
        this.input.on('pointermove', this.updateRotation, this);

        // Create stylish instruction panel
        const panelBg = this.add.rectangle(
            centerX,
            centerY + 150,
            400,
            100,
            0x000000,
            0.7
        );
        panelBg.setStrokeStyle(2, 0xffcc00);

        // Add instructions text with better styling
        const instructions = this.add.text(
            centerX,
            centerY + 150,
            'Click and drag to rotate the lockpick\nFind the sweet spot!',
            {
                fontSize: '24px',
                fontFamily: 'monospace',
                color: '#ffcc00',
                align: 'center',
                padding: { x: 20, y: 10 },
                shadow: { color: '#000000', blur: 5, offsetX: 2, offsetY: 2 }
            }
        ).setOrigin(0.5);
        instructions.setDepth(102);
    }

    // Single update method that satisfies both Scene and MiniGame interfaces
    update(time?: number, delta: number = 0): void {
        // Add subtle floating animation to the target zone
        if (this.lock) {
            this.lock.setScale(1 + Math.sin(this.game.getTime() / 500) * 0.02);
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

        // Success effects
        // Create a golden glow
        const glow = this.add.graphics();
        glow.lineStyle(20, 0xffcc00, 0.5);
        glow.strokeCircle(this.cameras.main.centerX, this.cameras.main.centerY, 120);
        
        // Flash effect
        this.cameras.main.flash(500, 0, 255, 0);
        
        // Fade out the glow
        this.tweens.add({
            targets: glow,
            alpha: 0,
            duration: 500,
            ease: 'Power2'
        });

        // Multiple scale animations for the lock
        this.tweens.add({
            targets: this.lock,
            scale: 1.2,
            duration: 200,
            yoyo: true,
            ease: 'Back.easeOut',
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

        // Create a red glow for failure feedback
        const failureGlow = this.add.graphics();
        failureGlow.lineStyle(20, 0xff0000, 0.5);
        failureGlow.strokeCircle(this.cameras.main.centerX, this.cameras.main.centerY, 120);

        // Intense shake effect
        this.cameras.main.shake(200, 0.03);

        // Red flash with fade
        this.cameras.main.flash(200, 255, 0, 0, true);

        // Fade out the failure glow
        this.tweens.add({
            targets: failureGlow,
            alpha: 0,
            duration: 300,
            ease: 'Power2'
        });

        // Reset rotation with a bouncy spring effect
        this.tweens.add({
            targets: this.lockPick,
            rotation: 0,
            duration: 600,
            ease: 'Elastic.easeOut',
            easeParams: [1.2, 0.5]
        });
    }
}
