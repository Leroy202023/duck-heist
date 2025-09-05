import { Scene } from 'phaser';
import { MiniGame, MiniGameConfig, MiniGameResult } from '../types/MiniGame';
import { MiniGameType } from '../types/MiniGameType';

interface ExtendedMiniGameConfig extends MiniGameConfig {
    getPowerUpStrength?: (type: string) => number;
    onSuccess?: () => void;
    onFailure?: () => void;
}

export class LockPickingMinigame implements MiniGame {
    private scene: Scene;
    private config: ExtendedMiniGameConfig;
    private circle!: Phaser.GameObjects.Arc;
    private targetZone!: Phaser.GameObjects.Arc;
    private pointer!: Phaser.GameObjects.Arc;
    private isActive: boolean = false;
    private pointerAngle: number = 0;
    private targetAngle!: number;
    private successZoneSize!: number;
    private timeLeft!: number;
    private timerBar!: Phaser.GameObjects.Rectangle;
    private timerText!: Phaser.GameObjects.Text;
    private spaceKey?: Phaser.Input.Keyboard.Key;
    private gameObjects: Phaser.GameObjects.GameObject[] = [];
    private startTime: number = 0;
    private result: MiniGameResult = {
        success: false,
        score: 0,
        timeTaken: 0,
        perfect: false
    };

    constructor(scene: Scene) {
        this.scene = scene;
        this.config = {
            type: MiniGameType.LOCK_PICKING,
            difficulty: 1,
            timeLimit: 10000
        };
    }

    init(config: MiniGameConfig): void {
        this.config = config as ExtendedMiniGameConfig;
        this.setupGame();
    }

    private setupGame(): void {
        this.targetAngle = Phaser.Math.Between(0, 360);
        
        // Get lock mastery bonus if available
        const lockMasteryBonus = this.config.getPowerUpStrength?.('LOCK_MASTERY') ?? 1;
        
        // Adjust difficulty based on power-up
        const effectiveDifficulty = Math.max(1, this.config.difficulty / lockMasteryBonus);
        
        // Calculate success zone size and time based on effective difficulty
        this.successZoneSize = Phaser.Math.Linear(30, 10, effectiveDifficulty / 10); // Degrees
        this.timeLeft = Phaser.Math.Linear(20, 10, effectiveDifficulty / 10); // Seconds
        this.create();
    }

    start(): void {
        this.startTime = this.scene.time.now;
        this.isActive = true;
    }

    end(): MiniGameResult {
        this.isActive = false;
        this.destroy();
        this.result.timeTaken = this.scene.time.now - this.startTime;
        return this.result;
    }

    private create(): void {
        const centerX = this.scene.cameras.main.centerX;
        const centerY = this.scene.cameras.main.centerY;
        const radius = 100;

        // Create background overlay
        const overlay = this.scene.add.rectangle(0, 0, 
            this.scene.cameras.main.width, 
            this.scene.cameras.main.height, 
            0x000000, 0.7
        );
        overlay.setOrigin(0, 0);
        this.gameObjects.push(overlay);

        // Create the main circle
        this.circle = this.scene.add.circle(centerX, centerY, radius, 0x333333);
        this.circle.setStrokeStyle(2, 0xffffff);
        this.gameObjects.push(this.circle);

        // Create the target zone
        const targetStart = this.targetAngle - this.successZoneSize / 2;
        this.targetZone = this.scene.add.arc(centerX, centerY, radius, 
            Phaser.Math.DegToRad(targetStart),
            Phaser.Math.DegToRad(targetStart + this.successZoneSize),
            false, 0x00ff00, 0.3);
        this.gameObjects.push(this.targetZone);

        // Create the pointer
        this.pointer = this.scene.add.circle(centerX, centerY, 5, 0xff0000);
        this.updatePointerPosition();
        this.gameObjects.push(this.pointer);

        // Create timer bar
        this.timerBar = this.scene.add.rectangle(
            centerX - 100, centerY + 150,
            200, 20, 0x00ff00
        );
        this.timerBar.setOrigin(0, 0.5);
        this.gameObjects.push(this.timerBar);

        // Create timer text
        this.timerText = this.scene.add.text(
            centerX, centerY + 150,
            this.timeLeft.toFixed(1) + 's',
            { fontSize: '24px', color: '#ffffff' }
        );
        this.timerText.setOrigin(0.5);
        this.gameObjects.push(this.timerText);

        // Instructions text
        const instructions = this.scene.add.text(
            centerX, centerY - 150,
            'Press SPACE when the pointer is in the green zone!',
            { fontSize: '18px', color: '#ffffff' }
        );
        instructions.setOrigin(0.5);
        this.gameObjects.push(instructions);

        // Start the game
        this.isActive = true;

        // Listen for space key
        this.spaceKey = this.scene.input.keyboard?.addKey('SPACE');
        this.spaceKey?.on('down', this.tryLock, this);
    }

    update(delta: number): void {
        if (!this.isActive) return;

        // Update pointer rotation
        const rotationSpeed = Phaser.Math.Linear(2, 4, this.config.difficulty / 10);
        this.pointerAngle = (this.pointerAngle + rotationSpeed) % 360;
        this.updatePointerPosition();

        // Update timer
        this.timeLeft -= delta / 1000;
        this.updateTimer();

        if (this.timeLeft <= 0) {
            this.gameFailed();
        }
    }

    private updatePointerPosition(): void {
        const centerX = this.scene.cameras.main.centerX;
        const centerY = this.scene.cameras.main.centerY;
        const radius = 100;
        const angle = Phaser.Math.DegToRad(this.pointerAngle);

        this.pointer.setPosition(
            centerX + radius * Math.cos(angle),
            centerY + radius * Math.sin(angle)
        );
    }

    private updateTimer(): void {
        // Update timer bar width
        const progress = this.timeLeft / Phaser.Math.Linear(20, 10, this.config.difficulty / 10);
        const width = Math.max(0, 200 * progress);
        this.timerBar.width = width;

        // Update timer text
        this.timerText.setText(Math.max(0, this.timeLeft).toFixed(1) + 's');

        // Change color based on time left
        if (this.timeLeft < 5) {
            this.timerBar.setFillStyle(0xff0000);
        }
    }

    private tryLock(): void {
        if (!this.isActive) return;

        const targetStart = this.targetAngle - this.successZoneSize / 2;
        const targetEnd = this.targetAngle + this.successZoneSize / 2;

        // Check if pointer is in target zone
        if (this.pointerAngle >= targetStart && this.pointerAngle <= targetEnd) {
            this.gameSucceeded();
        } else {
            this.gameFailed();
        }
    }

    private gameSucceeded(): void {
        this.isActive = false;
        this.result.success = true;
        this.result.score = 100;
        this.result.perfect = true;
        this.config.onSuccess?.();
        this.destroy();
    }

    private gameFailed(): void {
        this.isActive = false;
        this.result.success = false;
        this.result.score = 0;
        this.result.perfect = false;
        this.config.onFailure?.();
        this.destroy();
    }

    destroy(): void {
        this.isActive = false;
        this.spaceKey?.off('down', this.tryLock);
        this.gameObjects.forEach(obj => obj.destroy());
        this.gameObjects = [];
    }
}
