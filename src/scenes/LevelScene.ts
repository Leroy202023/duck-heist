import { Scene } from 'phaser';
import { Player } from '../entities/Player';
import { Guard } from '../entities/Guard';
import { PowerUp, PowerUpType } from '../entities/PowerUp';
import { SaveManager } from '../managers/SaveManager';
import { EventManager } from '../managers/EventManager';
import { GameUI } from '../utils/GameUI';
import { LevelConfig } from '../types/GameTypes';
import { PowerUpManager } from '../managers/PowerUpManager';
import { GameScene } from '../types/GameScene';
import { MiniGameResult } from '../minigames/BaseMiniGame';

export abstract class LevelScene extends Scene implements GameScene {
    public player!: Player;
    protected guards: Guard[] = [];
    protected powerUps: PowerUp[] = [];
    protected collectibles: Phaser.GameObjects.Sprite[] = [];
    protected score: number = 0;
    protected timeElapsed: number = 0;
    protected levelConfig: LevelConfig;
    protected saveManager: SaveManager;
    protected eventManager: EventManager;
    public powerUpManager!: PowerUpManager;
    public npcManager: any; // Add proper type when implementing
    protected powerUpsCollected: Set<PowerUpType> = new Set();
    protected detectionCount: number = 0;
    private pauseButton!: Phaser.GameObjects.Container;
    private scoreText!: Phaser.GameObjects.Text;
    private timeText!: Phaser.GameObjects.Text;
    private statusEffects: Map<PowerUpType, { icon: Phaser.GameObjects.Sprite; timer: Phaser.Time.TimerEvent }> = new Map();

    constructor(levelKey: string) {
        super({ key: levelKey });
        this.saveManager = new SaveManager();
        this.eventManager = EventManager.getInstance();
        this.powerUpManager = new PowerUpManager(this);
        // Don't call getLevelConfig() in constructor - call it when needed
        this.levelConfig = {
            key: levelKey,
            name: levelKey,
            description: '',
            difficulty: 1,
            requiredScore: 100,
            powerUps: []
        };
    }

    public onMiniGameComplete(result: MiniGameResult): void {
        // Override in subclasses as needed
    }

    protected abstract getLevelConfig(): LevelConfig;
    protected abstract createLevel(): void;
    protected abstract createCollectibles(): void;
    protected abstract createGuards(): void;

    create(): void {
        // Get level config now that subclass is fully initialized
        this.levelConfig = this.getLevelConfig();
        
        // Create common level elements
        this.createCommonUI();
        this.createPlayer();
        
        // Create level-specific elements
        this.createLevel();
        this.createCollectibles();
        this.createGuards();
        this.createPowerUps();

        // Set up collisions
        this.setupCollisions();

        // Set up input handlers
        this.setupInputHandlers();

        // Start level timer
        this.startLevelTimer();
    }

    private createCommonUI(): void {
        // Create score display
        this.scoreText = this.add.text(20, 20, 'Score: 0', {
            fontSize: '24px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        });

        // Create timer display
        this.timeText = this.add.text(20, 60, 'Time: 0:00', {
            fontSize: '24px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        });

        // Create pause button
        this.pauseButton = GameUI.createButton(this, {
            x: this.cameras.main.width - 60,
            y: 40,
            text: '❚❚',
            onClick: () => this.pauseGame(),
            style: {
                fontSize: '24px',
                backgroundColor: 0x000000
            }
        });

        // Create status effect container
        this.add.container(this.cameras.main.width - 200, 20);
    }

    private createPlayer(): void {
        this.player = new Player(this, 100, 100);
        this.cameras.main.startFollow(this.player);
    }

    protected createPowerUps(): void {
        // Create power-ups based on level config
        this.levelConfig.powerUps.forEach(type => {
            const x = Phaser.Math.Between(100, this.cameras.main.width - 100);
            const y = Phaser.Math.Between(100, this.cameras.main.height - 100);
            
            const powerUp = this.powerUpManager.createPowerUp(type, x, y);
            this.powerUps.push(powerUp);
        });
    }

    private setupCollisions(): void {
        // Player with guards
        this.guards.forEach(guard => {
            this.physics.add.overlap(
                this.player,
                guard,
                () => this.onGuardCollision(guard)
            );
        });

        // Player with collectibles
        this.collectibles.forEach(collectible => {
            this.physics.add.overlap(
                this.player,
                collectible,
                () => this.onCollectibleCollected(collectible)
            );
        });
    }

    private setupInputHandlers(): void {
        // Pause on ESC
        this.input.keyboard!.on('keydown-ESC', () => this.pauseGame());
    }

    private startLevelTimer(): void {
        this.time.addEvent({
            delay: 1000,
            callback: this.updateTimer,
            callbackScope: this,
            loop: true
        });
    }

    private updateTimer(): void {
        this.timeElapsed++;
        const minutes = Math.floor(this.timeElapsed / 60);
        const seconds = this.timeElapsed % 60;
        this.timeText.setText(`Time: ${minutes}:${seconds.toString().padStart(2, '0')}`);
    }

    protected onGuardCollision(guard: Guard): void {
        if (this.player.getStealthMode()) return;

        this.detectionCount++;
        this.cameras.main.shake(200, 0.01);
        
        // Show alert effect
        const alertText = this.add.text(
            guard.x,
            guard.y - 50,
            '!',
            {
                fontSize: '48px',
                color: '#ff0000',
                stroke: '#ffffff',
                strokeThickness: 4
            }
        ).setOrigin(0.5);

        this.tweens.add({
            targets: alertText,
            y: alertText.y - 30,
            alpha: 0,
            duration: 500,
            onComplete: () => alertText.destroy()
        });

        this.eventManager.emit({
            type: 'playerDetected',
            data: { guard }
        });
    }

    protected onCollectibleCollected(collectible: Phaser.GameObjects.Sprite): void {
        // Add score based on collectible type
        const scoreValue = 100;
        this.addScore(scoreValue);

        // Play collect animation
        this.tweens.add({
            targets: collectible,
            scale: 0,
            angle: 360,
            duration: 300,
            onComplete: () => collectible.destroy()
        });

        // Create floating score text
        GameUI.createPopupText(
            this,
            collectible.x,
            collectible.y,
            `+${scoreValue}`,
            {
                fontSize: '24px',
                color: '#ffff00'
            }
        );

        this.eventManager.emit({
            type: 'itemCollected',
            data: { item: collectible }
        });
    }

    protected onPowerUpCollected(type: PowerUpType): void {
        const powerUp = this.powerUpManager.getPowerUp(type);
        if (powerUp?.activate()) {
            this.powerUpsCollected.add(type);
            this.eventManager.emit({
                type: 'powerUpCollected',
                data: { type }
            });
        }
    }

    protected addScore(points: number): void {
        this.score += points;
        this.scoreText.setText(`Score: ${this.score}`);

        this.eventManager.emit({
            type: 'scoreUpdate',
            data: { score: this.score }
        });
    }

    private pauseGame(): void {
        this.scene.pause();
        this.scene.launch('PauseScene', { fromScene: this.scene.key });
    }

    protected levelComplete(): void {
        // Save progress
        this.eventManager.emit({
            type: 'levelComplete',
            data: {
                levelKey: this.scene.key,
                score: this.score,
                time: this.timeElapsed,
                powerUpsCollected: Array.from(this.powerUpsCollected),
                detections: this.detectionCount
            }
        });

        // Show completion screen
        const panel = GameUI.createPanel(
            this,
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            400,
            500,
            {
                backgroundColor: 0x000000,
                alpha: 0.9,
                cornerRadius: 10
            }
        );

        const title = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY - 180,
            'Level Complete!',
            {
                fontSize: '36px',
                color: '#ffff00'
            }
        ).setOrigin(0.5);

        const stats = [
            `Score: ${this.score}`,
            `Time: ${Math.floor(this.timeElapsed / 60)}:${(this.timeElapsed % 60).toString().padStart(2, '0')}`,
            `Power-ups: ${this.powerUpsCollected.size}`,
            `Detections: ${this.detectionCount}`
        ];

        const statsText = stats.map((stat, index) => {
            return this.add.text(
                this.cameras.main.centerX,
                this.cameras.main.centerY - 80 + (index * 40),
                stat,
                {
                    fontSize: '24px',
                    color: '#ffffff'
                }
            ).setOrigin(0.5);
        });

        const continueButton = GameUI.createButton(this, {
            x: this.cameras.main.centerX,
            y: this.cameras.main.centerY + 180,
            text: 'Continue',
            onClick: () => this.scene.start('LevelSelectScene'),
            style: {
                fontSize: '24px',
                backgroundColor: 0x006600
            }
        });

        panel.add([title, ...statsText, continueButton]);
    }

    update(time: number, delta: number): void {
        // Handle player input and update
        const cursors = this.input.keyboard!.createCursorKeys();
        const movement = {
            x: 0,
            y: 0
        };

        if (cursors.left.isDown || this.input.keyboard!.addKey('A').isDown) {
            movement.x = -1;
        } else if (cursors.right.isDown || this.input.keyboard!.addKey('D').isDown) {
            movement.x = 1;
        }

        if (cursors.up.isDown || this.input.keyboard!.addKey('W').isDown) {
            movement.y = -1;
        } else if (cursors.down.isDown || this.input.keyboard!.addKey('S').isDown) {
            movement.y = 1;
        }

        const isStealthPressed = this.input.keyboard!.addKey('SHIFT').isDown;
        
        // Update entities
        this.player.update(movement, isStealthPressed);
        this.guards.forEach(guard => guard.update(time, delta));
        this.powerUps.forEach(powerUp => powerUp.update(time, delta));

        // Check level completion
        if (this.collectibles.length === 0) {
            this.levelComplete();
        }
    }
}
