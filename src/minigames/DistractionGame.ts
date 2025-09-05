import { Scene } from 'phaser';

export interface DistractionConfig {
    difficulty: number; // 1-10, affects timing and required precision
    onSuccess: () => void;
    onFailure: () => void;
}

export class DistractionGame extends Scene {
    private config!: DistractionConfig;
    private targets: Phaser.GameObjects.Arc[] = [];
    private cursor!: Phaser.GameObjects.Arc;
    private isActive: boolean = false;
    private cursorSpeed: number = 5;
    private cursorPosition: number = 0;
    private timerBar!: Phaser.GameObjects.Rectangle;
    private timeLeft!: number;
    private remainingTargets!: number;

    constructor() {
        super({ key: 'DistractionGame' });
    }

    init(config: DistractionConfig): void {
        this.config = config;
        this.timeLeft = Phaser.Math.Linear(15, 8, config.difficulty / 10);
        this.remainingTargets = Math.ceil(config.difficulty / 2);
    }

    create(): void {
        // Create dark overlay
        this.add.rectangle(0, 0, 800, 600, 0x000000, 0.7)
            .setOrigin(0, 0);

        // Create meter background
        this.add.rectangle(200, 300, 400, 40, 0x333333)
            .setOrigin(0, 0.5);

        // Create targets
        for (let i = 0; i < this.remainingTargets; i++) {
            const x = Phaser.Math.Between(220, 580);
            const target = this.add.arc(x, 300, 15, 0, 360, false, 0x00ff00, 0.5);
            this.targets.push(target);
        }

        // Create cursor
        this.cursor = this.add.arc(200, 300, 10, 0, 360, false, 0xff0000);

        // Create timer bar
        this.timerBar = this.add.rectangle(200, 250, 400, 20, 0x00ff00)
            .setOrigin(0, 0.5);

        // Add instructions
        this.add.text(400, 200, 'Press SPACE when the cursor overlaps with green zones!', {
            fontSize: '18px',
            color: '#ffffff'
        }).setOrigin(0.5);

        // Listen for space key
        this.input.keyboard?.addKey('SPACE').on('down', this.checkHit, this);

        // Start the game
        this.isActive = true;
    }

    update(time: number, delta: number): void {
        if (!this.isActive) return;

        // Update cursor position
        this.cursorPosition += this.cursorSpeed * (delta / 1000);
        if (this.cursorPosition > 400) {
            this.cursorPosition = 0;
            this.cursor.x = 200;
        } else {
            this.cursor.x = 200 + this.cursorPosition;
        }

        // Update timer
        this.timeLeft -= delta / 1000;
        const progress = this.timeLeft / Phaser.Math.Linear(15, 8, this.config.difficulty / 10);
        this.timerBar.width = Math.max(0, 400 * progress);

        if (this.timeLeft <= 0) {
            this.gameOver(false);
        }
    }

    private checkHit(): void {
        if (!this.isActive) return;

        let hitTarget = false;
        for (let i = this.targets.length - 1; i >= 0; i--) {
            const target = this.targets[i];
            const distance = Math.abs(this.cursor.x - target.x);

            if (distance < 20) { // Hit threshold
                hitTarget = true;
                target.destroy();
                this.targets.splice(i, 1);
                this.remainingTargets--;

                // Create hit effect
                const hitEffect = this.add.arc(target.x, target.y, 20, 0, 360, false, 0xffff00, 0.5);
                this.tweens.add({
                    targets: hitEffect,
                    scaleX: 2,
                    scaleY: 2,
                    alpha: 0,
                    duration: 500,
                    onComplete: () => hitEffect.destroy()
                });

                break;
            }
        }

        if (!hitTarget) {
            // Miss penalty
            this.timeLeft = Math.max(0, this.timeLeft - 2);
            
            // Create miss effect
            const missEffect = this.add.arc(this.cursor.x, this.cursor.y, 20, 0, 360, false, 0xff0000, 0.5);
            this.tweens.add({
                targets: missEffect,
                scaleX: 2,
                scaleY: 2,
                alpha: 0,
                duration: 500,
                onComplete: () => missEffect.destroy()
            });
        }

        if (this.remainingTargets === 0) {
            this.gameOver(true);
        }
    }

    private gameOver(success: boolean): void {
        this.isActive = false;
        if (success) {
            this.config.onSuccess();
        } else {
            this.config.onFailure();
        }
        this.scene.stop();
    }
}
