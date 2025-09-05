import { BaseLevelScene, LevelConfig } from '../BaseLevelScene';
import { PowerUpType } from '../../entities/PowerUp';

export class TutorialLevel extends BaseLevelScene {
    constructor() {
        const config: LevelConfig = {
            name: 'TutorialLevel',
            tilemap: 'tutorial_map',
            tilesets: [
                { name: 'lawn_tileset', key: 'lawn' },
                { name: 'house_tileset', key: 'house' }
            ],
            startPosition: { x: 100, y: 100 },
            background: 'backyard_bg',
            music: 'tutorial_music',
            ambientSounds: ['birds_chirping', 'wind'],
            collectibles: [
                {
                    type: 'bread',
                    position: { x: 300, y: 100 },
                    points: 100
                },
                {
                    type: 'sandwich',
                    position: { x: 500, y: 300 },
                    points: 200
                }
            ],
            npcs: [
                {
                    type: 'dog',
                    position: { x: 400, y: 200 },
                    patrolPath: [
                        { x: 400, y: 200 },
                        { x: 400, y: 400 }
                    ]
                }
            ],
            powerUps: [
                {
                    type: PowerUpType.SPEED_QUACK,
                    position: { x: 200, y: 300 }
                },
                {
                    type: PowerUpType.STEALTH_FEATHERS,
                    position: { x: 600, y: 200 }
                }
            ]
        };
        super(config);
    }

    protected createLayers(): void {
        // Get all tilesets
        const tilesets = this.config.tilesets.map(tileset => {
            const set = this.map.getTileset(tileset.name);
            if (!set) throw new Error(`Tileset ${tileset.name} not found`);
            return set;
        });

        // Create ground layer
        const groundLayer = this.map.createLayer('Ground', tilesets);
        if (!groundLayer) throw new Error('Ground layer not found');
        this.layers.ground = groundLayer;

        // Create obstacles layer
        const obstaclesLayer = this.map.createLayer('Obstacles', tilesets);
        if (!obstaclesLayer) throw new Error('Obstacles layer not found');
        this.layers.obstacles = obstaclesLayer;

        // Create decoration layer
        const decorationsLayer = this.map.createLayer('Decorations', tilesets);
        if (!decorationsLayer) throw new Error('Decorations layer not found');
        this.layers.decorations = decorationsLayer;
    }

    protected setCollisionLayers(): void {
        // Set collisions for obstacles
        this.layers.obstacles.setCollisionByProperty({ collidable: true });

        // Add collider between player and obstacles
        this.physics.add.collider(this.player, this.layers.obstacles);

        // Add collider between NPCs and obstacles
        this.physics.add.collider(
            this.npcManager.getActiveNPCs(),
            this.layers.obstacles
        );
    }

    protected levelComplete(): void {
        // Show completion message
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        const messageBox = this.add.rectangle(
            centerX,
            centerY,
            400,
            200,
            0x000000,
            0.8
        );
        messageBox.setScrollFactor(0);

        const messageText = this.add.text(
            centerX,
            centerY - 40,
            'Tutorial Complete!\nYou\'re ready for your first heist!',
            {
                fontSize: '24px',
                color: '#ffffff',
                align: 'center'
            }
        );
        messageText.setOrigin(0.5);
        messageText.setScrollFactor(0);

        // Add continue button
        const continueButton = this.add.rectangle(
            centerX,
            centerY + 40,
            200,
            40,
            0x00ff00,
            0.8
        );
        continueButton.setScrollFactor(0);
        continueButton.setInteractive();

        const buttonText = this.add.text(
            centerX,
            centerY + 40,
            'Continue',
            {
                fontSize: '20px',
                color: '#ffffff'
            }
        );
        buttonText.setOrigin(0.5);
        buttonText.setScrollFactor(0);

        // Handle button click
        continueButton.on('pointerdown', () => {
            this.scene.start('ParkLevel'); // Start the first real level
        });
    }

    protected updateLevel(time: number, delta: number): void {
        // Tutorial-specific update logic
        // For example, showing help texts based on player's position or actions
        this.updateHelpTexts();
    }

    private helpTexts: { [key: string]: boolean } = {
        movement: false,
        stealth: false,
        collectibles: false,
        powerUps: false,
        complete: false
    };

    private updateHelpTexts(): void {
        const player = this.player;

        // Show movement help at start
        if (!this.helpTexts.movement) {
            this.showHelpText(
                'Use arrow keys to move',
                player.x,
                player.y - 50,
                'movement'
            );
        }

        // Show stealth help when moving
        const body = player.body as Phaser.Physics.Arcade.Body;
        if (!this.helpTexts.stealth && body?.velocity.length() > 0) {
            this.showHelpText(
                'Hold SHIFT to move stealthily',
                player.x,
                player.y - 50,
                'stealth'
            );
        }

        // Show collectibles help near first collectible
        const nearCollectible = this.physics.closest(
            player,
            this.collectibles.getChildren()
        ) as Phaser.GameObjects.Sprite;
        
        if (nearCollectible && !this.helpTexts.collectibles &&
            Phaser.Math.Distance.Between(
                player.x, player.y,
                nearCollectible.x, nearCollectible.y
            ) < 150) {
            this.showHelpText(
                'Collect items while avoiding detection',
                player.x,
                player.y - 50,
                'collectibles'
            );
        }

        // Show power-up help when near first power-up
        if (!this.helpTexts.powerUps && this.powerUpManager.getPowerUp(PowerUpType.SPEED_QUACK)) {
            this.showHelpText(
                'Press Q, E, or R to use power-ups',
                player.x,
                player.y - 50,
                'powerUps'
            );
        }
    }

    private showHelpText(text: string, x: number, y: number, key: string): void {
        if (this.helpTexts[key]) return;

        this.helpTexts[key] = true;
        const helpText = this.add.text(x, y, text, {
            fontSize: '16px',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 },
            color: '#ffffff'
        });
        helpText.setOrigin(0.5);

        // Fade out after 5 seconds
        this.tweens.add({
            targets: helpText,
            alpha: 0,
            duration: 500,
            delay: 5000,
            onComplete: () => helpText.destroy()
        });
    }
}
