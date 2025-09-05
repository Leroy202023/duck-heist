import { Scene } from 'phaser';
import { LevelLoader } from '../loaders/LevelLoader';
import { PowerUpManager } from '../systems/PowerUpManager';
import { PowerUpType } from '../types/PowerUpType';
import { PowerUp } from '../objects/PowerUp';
import { Guard } from '../objects/Guard';
import { Types } from 'phaser';
import { PlayerSprite } from '../types/PlayerSprite';

export class BaseScene extends Scene {
    protected levelLoader: LevelLoader;
    protected player!: PlayerSprite;
    protected map: Phaser.Tilemaps.Tilemap | null = null;
    protected cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    protected powerUpManager: PowerUpManager;
    protected guards: Guard[] = [];

    constructor(key: string) {
        super({ key });
        this.levelLoader = new LevelLoader(this);
        this.powerUpManager = new PowerUpManager(this);
    }

    protected initializeInput(): void {
        if (this.input?.keyboard) {
            this.cursors = this.input.keyboard.createCursorKeys();
        }
    }

    preload(): void {
        // Load player sprite
        this.load.image('player', 'assets/sprites/player/duck_placeholder.png');
    }

    create(): void {
        // Initialize input
        this.initializeInput();

        // Create player sprite
        this.player = this.physics.add.sprite(100, 100, 'player') as PlayerSprite;
        this.player.id = 'player';
        this.player.setCollideWorldBounds(true);

        // Set up camera to follow player
        this.cameras.main.startFollow(this.player);
        this.cameras.main.setZoom(1);

        // Set up power-up collision handling
        this.children.list
            .filter(child => child instanceof PowerUp)
            .forEach(powerUp => {
                this.physics.add.overlap(
                    this.player,
                    powerUp,
                    (obj1: any, obj2: any) => this.handlePowerUpCollision(obj1, obj2),
                    undefined,
                    this
                );
            });
    }

    private handlePowerUpCollision(player: Phaser.Types.Physics.Arcade.GameObjectWithBody, powerUpObject: Phaser.Types.Physics.Arcade.GameObjectWithBody): void {
        const powerUp = powerUpObject as PowerUp;
        if (powerUp) {
            const config = powerUp.getConfig();
            this.powerUpManager.addPowerUp(powerUp.id, config.type, config.duration);
            powerUp.destroy();

            // Show power-up text
            const text = this.add.text(
                powerUp.x,
                powerUp.y - 20,
                `${config.type} activated!`,
                {
                    fontSize: '16px',
                    color: '#ffffff',
                    backgroundColor: '#000000',
                    padding: { x: 5, y: 2 }
                }
            );
            text.setOrigin(0.5);

            // Fade out and destroy the text
            this.tweens.add({
                targets: text,
                y: text.y - 30,
                alpha: 0,
                duration: 1500,
                onComplete: () => text.destroy()
            });
        }
    }

    update(time: number, delta: number): void {
        if (!this.input?.keyboard) return;
        
        // Update power-ups
        this.powerUpManager.update();

        // Handle player movement with power-ups
        this.cursors = this.input.keyboard.createCursorKeys();
        const baseSpeed = 160;
        const speedMultiplier = this.powerUpManager.hasPowerUp(this.player.id, PowerUpType.SPEED_BOOST) ? 2 : 1;
        const speed = baseSpeed * speedMultiplier;

        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-speed);
            this.player.setFlipX(true);
        } else if (this.cursors.right.isDown) {
            this.player.setVelocityX(speed);
            this.player.setFlipX(false);
        } else {
            this.player.setVelocityX(0);
        }

        if (this.cursors.up.isDown) {
            this.player.setVelocityY(-speed);
        } else if (this.cursors.down.isDown) {
            this.player.setVelocityY(speed);
        } else {
            this.player.setVelocityY(0);
        }

        // Update player alpha based on stealth power-up
        const isStealthActive = this.powerUpManager.hasPowerUp(this.player.id, PowerUpType.STEALTH);
        this.player.setAlpha(isStealthActive ? 0.5 : 1);

        // Update guards and check for player detection
        for (const guard of this.guards) {
            guard.update();
            if (guard.isPlayerInSight(this.player) && !isStealthActive) {
                this.onPlayerDetected();
            }
        }
    }

    protected onPlayerDetected(): void {
        // Override in subclass to handle player detection
    }

    protected setupCollisions(): void {
        if (!this.map) return;

        // Get obstacle layer and set up collision
        const obstaclesLayer = this.map.layers.find((layer: Phaser.Tilemaps.LayerData) => layer.name === 'Obstacles');
        if (obstaclesLayer && obstaclesLayer.tilemapLayer) {
            this.physics.add.collider(this.player, obstaclesLayer.tilemapLayer);
        }
    }

    public getPowerUpStrength(type: PowerUpType): number {
        return this.powerUpManager.hasPowerUp(this.player.id, type) ? 2 : 1;
    }
}
