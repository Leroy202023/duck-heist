import { Scene } from 'phaser';
import { MiniGame, MiniGameConfig, MiniGameResult } from '../types/MiniGame';

export class QuickTimeMinigameScene extends Scene {
    private minigame!: QuickTimeMinigame;

    constructor() {
        super({ key: 'QuickTimeMinigameScene' });
    }

    create() {
        this.minigame = new QuickTimeMinigame(this);
        this.minigame.setup();
    }

    update(time: number, delta: number) {
        this.minigame.update(delta);
    }
}

export class QuickTimeMinigame implements MiniGame {
    private config!: MiniGameConfig;
    private timeLeft: number = 0;
    private startTime: number = 0;
    private sequences: string[] = [];
    private inputs: string[] = [];
    private sequenceDisplay?: Phaser.GameObjects.Container;
    private inputEnabled: boolean = false;
    
    private readonly possibleKeys = ['UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE'];
    private readonly sequenceLength = 4;

    constructor(private scene: Scene) {
    }

    init(config: MiniGameConfig): void {
        this.config = config;
        this.timeLeft = config.timeLimit || 10;
        this.sequences = [];
        this.inputs = [];
        this.generateSequence();
    }

    start(): void {
        this.startTime = Date.now();
        this.setup();
    }

    update(delta: number): void {
        if (this.sequenceDisplay) {
            this.sequenceDisplay.y = this.scene.cameras.main.centerY + 
                Math.sin(Date.now() / 500) * 5;
        }
    }

    end(): MiniGameResult {
        const timeTaken = (Date.now() - this.startTime) / 1000;
        const allInputsCorrect = this.inputs.every(
            (input, index) => input === this.sequences[index]
        );
        const score = this.calculateScore(timeTaken, allInputsCorrect);

        return {
            success: allInputsCorrect,
            score,
            timeTaken,
            perfect: score === 1000
        };
    }

    setup(): void {
        const centerX = this.scene.cameras.main.centerX;
        const centerY = this.scene.cameras.main.centerY;

        // Create sequence display
        this.sequenceDisplay = this.scene.add.container(centerX, centerY);
        this.sequenceDisplay.setDepth(102);

        // Add instructions
        const instructions = this.scene.add.text(centerX, centerY - 100,
            'Memorize the sequence!', {
                fontSize: '24px',
                color: '#ffffff',
                align: 'center'
            }).setOrigin(0.5);
        instructions.setDepth(102);

        // Show sequence animation
        this.showSequenceAnimation();

        // Set up input handlers
        this.possibleKeys.forEach(key => {
            this.scene.input.keyboard?.addKey(key).on('down', () => {
                if (this.inputEnabled) {
                    this.handleInput(key);
                }
            });
        });
    }

    private generateSequence(): void {
        this.sequences = [];
        for (let i = 0; i < this.sequenceLength; i++) {
            const randomKey = this.possibleKeys[
                Math.floor(Math.random() * this.possibleKeys.length)
            ];
            this.sequences.push(randomKey);
        }
    }

    private showSequenceAnimation(): void {
        if (!this.sequenceDisplay) return;

        this.inputEnabled = false;
        this.inputs = [];

        // Clear existing display
        this.sequenceDisplay.removeAll();

        // Show each key in sequence
        this.sequences.forEach((key, index) => {
            const x = (index - (this.sequenceLength - 1) / 2) * 100;
            const keyDisplay = this.createKeyDisplay(x, 0, key);
            this.sequenceDisplay?.add(keyDisplay);

            // Animate each key in sequence
            this.scene.time.delayedCall(index * 800, () => {
                this.scene.tweens.add({
                    targets: keyDisplay,
                    scale: { from: 0.8, to: 1.2 },
                    duration: 200,
                    yoyo: true,
                    ease: 'Cubic.easeOut'
                });
            });
        });

        // Enable input after showing sequence
        this.scene.time.delayedCall(this.sequences.length * 800 + 500, () => {
            this.inputEnabled = true;
            if (this.sequenceDisplay) {
                this.sequenceDisplay.removeAll();
                // Show empty boxes for input
                this.sequences.forEach((_, index) => {
                    const x = (index - (this.sequenceLength - 1) / 2) * 100;
                    const emptyDisplay = this.createEmptyKeyDisplay(x, 0);
                    this.sequenceDisplay?.add(emptyDisplay);
                });
            }
        });
    }

    private createKeyDisplay(x: number, y: number, key: string): Phaser.GameObjects.Container {
        const container = this.scene.add.container(x, y);
        
        // Background
        const bg = this.scene.add.rectangle(0, 0, 80, 80, 0x333333);
        container.add(bg);

        // Key text
        const text = this.scene.add.text(0, 0, key, {
            fontSize: '20px',
            color: '#ffffff'
        }).setOrigin(0.5);
        container.add(text);

        return container;
    }

    private createEmptyKeyDisplay(x: number, y: number): Phaser.GameObjects.Container {
        const container = this.scene.add.container(x, y);
        
        // Empty box
        const box = this.scene.add.rectangle(0, 0, 80, 80, 0x333333);
        box.setStrokeStyle(2, 0xffffff);
        container.add(box);

        return container;
    }

    private handleInput(key: string): void {
        if (!this.sequenceDisplay) return;

        this.inputs.push(key);
        
        // Update display
        const index = this.inputs.length - 1;
        const x = (index - (this.sequenceLength - 1) / 2) * 100;
        const keyDisplay = this.createKeyDisplay(x, 0, key);
        
        // Replace empty box with key display
        const oldDisplay = this.sequenceDisplay.getAt(index);
        if (oldDisplay) {
            oldDisplay.destroy();
        }
        this.sequenceDisplay.addAt(keyDisplay, index);

        // Check if the input was correct
        if (key !== this.sequences[this.inputs.length - 1]) {
            this.playFailureAnimation();
            return;
        }

        // Check if sequence is complete
        if (this.inputs.length === this.sequences.length) {
            this.playSuccessAnimation();
        }
    }

    private playSuccessAnimation(): void {
        this.inputEnabled = false;
        this.scene.cameras.main.flash(500, 0, 255, 0);

        if (this.sequenceDisplay) {
            this.scene.tweens.add({
                targets: this.sequenceDisplay,
                scale: 1.2,
                duration: 200,
                yoyo: true,
                onComplete: () => {
                    (this.scene as QuickTimeMinigameScene).scene.stop();
                    this.end();
                }
            });
        }
    }

    private playFailureAnimation(): void {
        this.inputEnabled = false;
        this.scene.cameras.main.shake(200, 0.02);
        this.scene.cameras.main.flash(200, 255, 0, 0);

        this.scene.time.delayedCall(500, () => {
            (this.scene as QuickTimeMinigameScene).scene.stop();
            this.end();
        });
    }

    private calculateScore(timeTaken: number, success: boolean): number {
        if (!success) return 0;
        const baseScore = 1000;
        const timeDeduction = timeTaken * 10;
        return Math.max(0, baseScore - timeDeduction);
    }
}
