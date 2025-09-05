import { Scene } from 'phaser';
import { MiniGameManager } from '../minigames/MiniGameManager';
import { GameScene } from '../types/GameScene';
import { NPCManager } from '../managers/NPCManager';
import { PowerUpManager } from '../managers/PowerUpManager';
import { Player } from '../entities/Player';
import { MiniGameResult } from '../minigames/MiniGame';

export class TestScene extends Scene implements GameScene {
    public npcManager!: NPCManager;
    public powerUpManager!: PowerUpManager;
    public player!: Player;
    private miniGameManager: MiniGameManager;

    constructor() {
        super({ key: 'TestScene' });
        
        // Initialize managers with mock implementations
        this.npcManager = {
            update: () => {},
            scene: this,
            npcs: [],
            alertRadius: 100,
            spawnNPC: () => {},
            despawnNPC: () => {},
            handleNPCCollision: () => {},
            updateNPCStates: () => {},
            updatePatrols: () => {},
            checkPlayerDetection: () => {},
            resetAlertLevel: () => {},
            onNPCAlert: () => {},
            onPlayerSpotted: () => {}
        } as unknown as NPCManager;

        this.powerUpManager = {
            update: () => {},
            scene: this,
            powerUps: [],
            createPowerUp: () => {},
            activatePowerUp: () => {},
            deactivatePowerUp: () => {},
            removePowerUp: () => {},
            clearPowerUps: () => {},
            getPowerUpStrength: () => 1
        } as unknown as PowerUpManager;

        this.player = {
            update: () => {},
            scene: this,
            isStealthMode: false,
            currentSpeed: 0,
            isDashing: false,
            isInWater: false,
            oxygen: 100,
            maxOxygen: 100,
            position: { x: 0, y: 0 },
            sprite: null,
            setPosition: () => {},
            move: () => {},
            dash: () => {},
            startStealth: () => {},
            endStealth: () => {},
            toggleStealth: () => {},
            startSwimming: () => {},
            endSwimming: () => {},
            damage: () => {},
            heal: () => {},
            die: () => {},
            respawn: () => {},
            updateOxygen: () => {}
        } as unknown as Player;
        this.miniGameManager = new MiniGameManager(this);
    }

    onMiniGameComplete(result: MiniGameResult): void {
        const text = this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.centerY + 100,
            result.success ? 
                `Lock picked successfully!\nScore: ${result.score}` : 
                'Failed to pick the lock',
            {
                font: '24px monospace',
                color: result.success ? '#00ff00' : '#ff0000',
                align: 'center'
            }
        ).setOrigin(0.5);

        // Fade out the text after a delay
        this.time.delayedCall(2000, () => {
            this.tweens.add({
                targets: text,
                alpha: 0,
                duration: 1000,
                onComplete: () => text.destroy()
            });
        });
    }

    create(): void {
        // Set a nice background with gradient
        const gradient = this.add.graphics();
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Create a vertical gradient background
        for (let y = 0; y < height; y++) {
            const colorObj = Phaser.Display.Color.Interpolate.ColorWithColor(
                Phaser.Display.Color.ValueToColor(0x222222),
                Phaser.Display.Color.ValueToColor(0x111111),
                height,
                y
            );
            gradient.lineStyle(1, Phaser.Display.Color.GetColor(colorObj.r, colorObj.g, colorObj.b), 1);
            gradient.lineBetween(0, y, width, y);
        }

        // Add a title
        this.add.text(width / 2, 100, 'Duck Heist', {
            fontFamily: 'monospace',
            fontSize: '48px',
            color: '#ffffff',
            align: 'center',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Add a subtitle
        this.add.text(width / 2, 160, 'Test Scene', {
            fontFamily: 'monospace',
            fontSize: '24px',
            color: '#888888',
            align: 'center'
        }).setOrigin(0.5);

        // Create a stylish button
        const buttonWidth = 300;
        const buttonHeight = 60;
        const buttonX = width / 2;
        const buttonY = height / 2;

        const button = this.add.rectangle(buttonX, buttonY, buttonWidth, buttonHeight, 0x444444);
        const buttonHighlight = this.add.rectangle(buttonX, buttonY, buttonWidth - 4, buttonHeight - 4, 0x666666);
        const buttonContainer = this.add.container(0, 0, [button, buttonHighlight]);

        const buttonText = this.add.text(buttonX, buttonY, 'Start Lock Picking Game', {
            fontFamily: 'monospace',
            fontSize: '24px',
            color: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);

        // Make button interactive
        button.setInteractive({ useHandCursor: true });

        // Add hover effects
        button.on('pointerover', () => {
            button.setFillStyle(0x555555);
            buttonHighlight.setFillStyle(0x777777);
            this.tweens.add({
                targets: buttonContainer,
                scaleX: 1.05,
                scaleY: 1.05,
                duration: 100
            });
        });

        button.on('pointerout', () => {
            button.setFillStyle(0x444444);
            buttonHighlight.setFillStyle(0x666666);
            this.tweens.add({
                targets: buttonContainer,
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
        });

        // Start minigame on click
        button.on('pointerdown', async () => {
            // Disable button
            button.disableInteractive();
            
            // Play click animation
            this.tweens.add({
                targets: buttonContainer,
                scaleX: 0.95,
                scaleY: 0.95,
                duration: 50,
                yoyo: true,
                onComplete: async () => {
                    // Fade out
                    this.cameras.main.fadeOut(500);
                    
                    // Start the minigame
                    await this.miniGameManager.startLockPickingGame({ 
                        difficulty: 0.5
                    });
                }
            });
        });
        const debugText = this.add.text(10, 10, 'Click anywhere to start the lockpicking game', {
            font: '20px monospace',
            color: '#00ff00'
        });

        // Make the scene clickable
        this.input.once('pointerdown', () => {
            debugText.setText('Starting lockpicking game...');
            this.cameras.main.fadeOut(500, 0, 0, 0, (_: any, progress: number) => {
                if (progress === 1) {
                    this.scene.start('LockPickingGame');
                }
            });
        });
    }
}
