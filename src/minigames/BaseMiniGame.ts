import { GameScene } from '../types/GameScene';

export interface MiniGameConfig {
    name: string;
    description: string;
    difficulty: 'easy' | 'medium' | 'hard';
    timeLimit?: number;
    attempts?: number;
}

export interface MiniGameResult {
    success: boolean;
    score: number;
    timeTaken: number;
    perfect: boolean;
}

export abstract class BaseMiniGame extends Phaser.Scene {
    protected config: MiniGameConfig;
    protected parentScene: GameScene;
    protected timeLeft: number = 0;
    protected attemptsLeft: number = 0;
    protected score: number = 0;
    protected isComplete: boolean = false;
    protected timer?: Phaser.Time.TimerEvent;

    constructor(config: MiniGameConfig, parentScene: GameScene) {
        super({ key: `MiniGame_${config.name}` });
        this.config = config;
        this.parentScene = parentScene;
        this.timeLeft = config.timeLimit || 0;
        this.attemptsLeft = config.attempts || 1;
    }

    public create(): void {
        // Set up common UI elements
        this.createUI();
        
        // Start timer if there's a time limit
        if (this.config.timeLimit) {
            this.startTimer();
        }

        // Set up specific mini-game
        this.setupMiniGame();
    }

    protected abstract setupMiniGame(): void;

    private createUI(): void {
        // Add background overlay
        const overlay = this.add.rectangle(
            0, 0,
            this.cameras.main.width,
            this.cameras.main.height,
            0x000000,
            0.7
        );
        overlay.setOrigin(0, 0);

        // Add title
        this.add.text(
            this.cameras.main.centerX,
            50,
            this.config.name,
            {
                fontSize: '32px',
                color: '#ffffff',
                backgroundColor: '#000000',
                padding: { x: 10, y: 5 }
            }
        ).setOrigin(0.5);

        // Add description
        this.add.text(
            this.cameras.main.centerX,
            100,
            this.config.description,
            {
                fontSize: '18px',
                color: '#cccccc',
                backgroundColor: '#000000',
                padding: { x: 10, y: 5 }
            }
        ).setOrigin(0.5);

        // Add time and attempts if applicable
        if (this.config.timeLimit) {
            this.add.text(
                10, 10,
                `Time: ${this.timeLeft}s`,
                {
                    fontSize: '24px',
                    color: '#ffffff'
                }
            );
        }

        if (this.config.attempts && this.config.attempts > 1) {
            this.add.text(
                this.cameras.main.width - 150, 10,
                `Attempts: ${this.attemptsLeft}`,
                {
                    fontSize: '24px',
                    color: '#ffffff'
                }
            );
        }
    }

    private startTimer(): void {
        this.timer = this.time.addEvent({
            delay: 1000,
            callback: this.updateTimer,
            callbackScope: this,
            loop: true
        });
    }

    private updateTimer(): void {
        this.timeLeft--;
        if (this.timeLeft <= 0) {
            this.onTimeUp();
        }
    }

    protected onTimeUp(): void {
        if (!this.isComplete) {
            this.completeMiniGame({
                success: false,
                score: 0,
                timeTaken: this.config.timeLimit || 0,
                perfect: false
            });
        }
    }

    protected useAttempt(): boolean {
        this.attemptsLeft--;
        if (this.attemptsLeft <= 0) {
            this.completeMiniGame({
                success: false,
                score: 0,
                timeTaken: this.config.timeLimit ? 
                    (this.config.timeLimit - this.timeLeft) : 0,
                perfect: false
            });
            return false;
        }
        return true;
    }

    protected completeMiniGame(result: MiniGameResult): void {
        if (this.isComplete) return;
        this.isComplete = true;

        // Stop timer if it exists
        if (this.timer) {
            this.timer.destroy();
        }

        // Show result screen
        this.showResult(result);

        // Return to parent scene after delay
        this.time.delayedCall(2000, () => {
            this.scene.stop();
            this.parentScene.scene.resume();
            this.parentScene.onMiniGameComplete(result);
        });
    }

    private showResult(result: MiniGameResult): void {
        const resultText = result.success ? 'SUCCESS!' : 'FAILED!';
        const color = result.success ? '#00ff00' : '#ff0000';

        // Add result text with animation
        const text = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            resultText,
            {
                fontSize: '64px',
                color: color,
                stroke: '#000000',
                strokeThickness: 6
            }
        ).setOrigin(0.5);

        // Add score if successful
        if (result.success) {
            this.add.text(
                this.cameras.main.centerX,
                this.cameras.main.centerY + 80,
                `Score: ${result.score}`,
                {
                    fontSize: '32px',
                    color: '#ffffff'
                }
            ).setOrigin(0.5);

            // Add perfect bonus indicator
            if (result.perfect) {
                this.add.text(
                    this.cameras.main.centerX,
                    this.cameras.main.centerY + 120,
                    'PERFECT!',
                    {
                        fontSize: '24px',
                        color: '#ffff00'
                    }
                ).setOrigin(0.5);
            }
        }

        // Add animation
        this.tweens.add({
            targets: text,
            scale: { from: 0, to: 1 },
            duration: 500,
            ease: 'Back.out'
        });
    }

    public update(time: number, delta: number): void {
        if (!this.isComplete) {
            this.updateMiniGame(time, delta);
        }
    }

    protected abstract updateMiniGame(time: number, delta: number): void;
}
