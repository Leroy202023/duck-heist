import { LevelScene } from './LevelScene';
import { Player } from '../entities/Player';
import { Guard } from '../entities/Guard';
import { PowerUp, PowerUpType } from '../entities/PowerUp';
import { LevelConfig } from '../types/GameTypes';
import { PowerUpManager } from '../managers/PowerUpManager';
import { GameScene } from '../types/GameScene';
import { MiniGameResult } from '../minigames/BaseMiniGame';
import { PlayerState } from '../types/PlayerState';
import { NPCManager } from '../managers/NPCManager';

export class TutorialScene extends LevelScene implements GameScene {
    private currentStep: number = -1;
    private tutorialText!: Phaser.GameObjects.Text;
    private continueText!: Phaser.GameObjects.Text;
    private tutorialSteps: { text: string; action: () => void }[];
    private tutorialGuard!: Guard;
    
    // Required by GameScene interface
    public powerUpManager!: PowerUpManager;
    public npcManager!: NPCManager;
    public player!: Player;

    constructor() {
        super('TutorialScene');
        this.tutorialSteps = [];
        
        // Initialize managers
        this.powerUpManager = new PowerUpManager(this);
        this.npcManager = new NPCManager(this);
    }
    
    public onMiniGameComplete(result: MiniGameResult): void {
        // TODO: Implement mini-game completion handling
    }

    preload() {
        // Create placeholder assets instead of loading missing files
        this.createPlaceholderAssets();
    }

    private createPlaceholderAssets(): void {
        // Create tutorial highlight texture
        const highlightGraphics = this.add.graphics();
        highlightGraphics.fillStyle(0xffff00, 0.3);
        highlightGraphics.fillCircle(25, 25, 25);
        highlightGraphics.lineStyle(2, 0xffff00);
        highlightGraphics.strokeCircle(25, 25, 25);
        highlightGraphics.generateTexture('tutorial_highlight', 50, 50);
        highlightGraphics.destroy();

        // Create collectible texture
        const collectibleGraphics = this.add.graphics();
        collectibleGraphics.fillStyle(0xffd700);
        collectibleGraphics.fillCircle(8, 8, 8);
        collectibleGraphics.lineStyle(2, 0xffa500);
        collectibleGraphics.strokeCircle(8, 8, 8);
        collectibleGraphics.generateTexture('collectible', 16, 16);
        collectibleGraphics.destroy();
    }

    protected getLevelConfig(): LevelConfig {
        return {
            key: 'tutorial',
            name: 'Tutorial',
            description: 'Learn the basics of Duck Heist',
            difficulty: 1,
            requiredScore: 100,
            powerUps: [PowerUpType.SPEED_QUACK, PowerUpType.STEALTH_FEATHERS] as PowerUpType[],
        };
    }

    protected createLevel(): void {
        // Create background
        this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, 0x000000)
            .setOrigin(0)
            .setAlpha(0.9);

        // Create tutorial UI
        this.createTutorialUI();
        this.setupTutorialInputHandlers();
    }

    protected createCollectibles(): void {
        // Create sample collectibles for the tutorial
        const positions = [
            { x: 300, y: 200 },
            { x: 500, y: 300 },
            { x: 700, y: 400 }
        ];

        positions.forEach(pos => {
            const collectible = this.add.sprite(pos.x, pos.y, 'collectible');
            this.collectibles.push(collectible);
            
            // Add floating animation
            this.tweens.add({
                targets: collectible,
                y: pos.y - 10,
                duration: 1000,
                yoyo: true,
                repeat: -1
            });
        });
    }

    protected createGuards(): void {
        // Create single guard for tutorial
        this.tutorialGuard = new Guard(
            this,
            600,
            300,
            [
                new Phaser.Math.Vector2(600, 300),
                new Phaser.Math.Vector2(800, 300)
            ]
        );
        
        this.guards.push(this.tutorialGuard);
    }

    create(): void {
        // Create the player
        this.player = new Player(this, 100, 100);
        
        // Call super after creating player
        super.create();
        
        // Initialize tutorial steps after entities are created
        this.tutorialSteps = this.createTutorialSteps();
        this.showNextStep();
    }

    private createTutorialUI(): void {
        // Create tutorial text container
        this.tutorialText = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.height - 150,
            '',
            {
                fontSize: '24px',
                fontFamily: 'Arial',
                color: '#ffffff',
                backgroundColor: '#000000cc',
                padding: { x: 20, y: 10 },
                wordWrap: { width: this.cameras.main.width - 100 }
            }
        ).setOrigin(0.5)
         .setScrollFactor(0);

        // Create continue prompt
        this.continueText = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.height - 80,
            'Press SPACE to continue',
            {
                fontSize: '18px',
                fontFamily: 'Arial',
                color: '#ffff00'
            }
        ).setOrigin(0.5)
         .setScrollFactor(0);

        // Add blinking animation to continue text
        this.tweens.add({
            targets: this.continueText,
            alpha: 0,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }

    private setupTutorialInputHandlers(): void {
        // Space to continue
        this.input.keyboard!.on('keydown-SPACE', () => {
            if (this.currentStep < this.tutorialSteps.length - 1) {
                this.showNextStep();
            } else {
                this.finishTutorial();
            }
        });
    }

    private highlightEntity(entity: Phaser.GameObjects.Sprite): void {
        const highlight = this.add.sprite(entity.x, entity.y, 'tutorial_highlight')
            .setScale(1.5)
            .setAlpha(0.5);

        this.tweens.add({
            targets: highlight,
            alpha: 0,
            scale: 2,
            duration: 1000,
            repeat: -1
        });
    }

    private showNextStep(): void {
        this.currentStep++;
        const step = this.tutorialSteps[this.currentStep];
        
        // Update text with fade effect
        this.tweens.add({
            targets: this.tutorialText,
            alpha: 0,
            duration: 200,
            onComplete: () => {
                this.tutorialText.setText(step.text);
                this.tweens.add({
                    targets: this.tutorialText,
                    alpha: 1,
                    duration: 200
                });
            }
        });

        // Execute step action
        step.action();
    }

    private createTutorialSteps(): { text: string; action: () => void }[] {
        return [
            {
                text: 'Welcome to Duck Heist! You play as a clever duck planning the perfect heist.',
                action: () => {
                    this.highlightEntity(this.player);
                }
            },
            {
                text: 'Watch out for guards! They patrol specific areas and will catch you if they spot you.',
                action: () => {
                    this.highlightEntity(this.tutorialGuard);
                }
            },
            {
                text: 'Hold SHIFT to enter stealth mode. You move slower but make less noise.',
                action: () => {
                    this.player.setPlayerState(PlayerState.STEALTHED);
                }
            },
            {
                text: 'Collect power-ups to gain temporary advantages.',
                action: () => {
                    if (this.powerUps.length > 0) {
                        this.highlightEntity(this.powerUps[0]);
                    }
                }
            },
            {
                text: 'Your goal is to collect valuable items while avoiding detection.',
                action: () => {
                    this.showObjectives();
                }
            },
            {
                text: 'Ready to start your first heist?',
                action: () => {
                    this.showStartPrompt();
                }
            }
        ];
    }

    private showObjectives(): void {
        // Display mission objectives UI
        const objectivesPanel = this.add.container(this.cameras.main.centerX, 100);
        
        const objectives = [
            'Collect valuable items',
            'Avoid guards',
            'Escape successfully'
        ];

        objectives.forEach((objective, index) => {
            objectivesPanel.add(
                this.add.text(0, index * 30, `• ${objective}`, {
                    fontSize: '20px',
                    color: '#ffff00'
                }).setOrigin(0.5, 0)
            );
        });
    }

    private showStartPrompt(): void {
        const startButton = this.add.rectangle(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            200,
            60,
            0x00ff00,
            0.8
        ).setInteractive();

        const startText = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY,
            'Start Heist',
            {
                fontSize: '24px',
                color: '#ffffff'
            }
        ).setOrigin(0.5);

        startButton.on('pointerover', () => {
            startButton.setFillStyle(0x00cc00);
        });

        startButton.on('pointerout', () => {
            startButton.setFillStyle(0x00ff00);
        });

        startButton.on('pointerdown', () => {
            this.finishTutorial();
        });
    }

    protected onPowerUpCollected(type: PowerUpType): void {
        if (!this.powerUpManager) return;

        // Try to activate the power-up
        const powerUp = this.powerUpManager.getPowerUp(type);
        if (powerUp?.activate()) {
            // Emit event
            this.eventManager.emit({
                type: 'powerUpCollected',
                data: { powerUpType: type }
            });
        }
    }

    private finishTutorial(): void {
        // Save that the tutorial has been completed
        this.eventManager.emit({
            type: 'levelComplete',
            data: {}
        });

        // Transition to the first level
        this.cameras.main.fade(500, 0, 0, 0);
        this.time.delayedCall(500, () => {
            this.scene.start('BankLevel');
        });
    }

// This is a placeholder to remove duplicate code sections
}
