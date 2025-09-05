
import { GameScene } from '../types/GameScene';
import { Player } from '../entities/Player';
import { NPCManager } from '../managers/NPCManager';
import { PowerUpManager } from '../managers/PowerUpManager';
import { PowerUpType } from '../entities/PowerUp';
import { QuestSystem, Quest } from '../systems/QuestSystem';
import { PlayerState } from '../types/PlayerState';

export interface LevelConfig {
    name: string;
    tilemap: string;
    tilesets: {
        name: string;
        key: string;
    }[];
    startPosition: { x: number; y: number };
    background?: string;
    music?: string;
    ambientSounds?: string[];
    collectibles?: {
        type: string;
        position: { x: number; y: number };
        points: number;
    }[];
    npcs?: {
        type: 'dog' | 'guard';
        position: { x: number; y: number };
        hasFlashlight?: boolean;
        patrolPath?: { x: number; y: number }[];
    }[];
    powerUps?: {
        type: PowerUpType;
        position: { x: number; y: number };
    }[];
}


export abstract class BaseLevelScene extends Phaser.Scene {
    // Satisfy GameScene interface
    public onMiniGameComplete(result?: any): void {
        // Placeholder: can be overridden in child scenes
    }
    public player!: Player;
    public npcManager!: NPCManager;
    public powerUpManager!: PowerUpManager;
    public questSystem: QuestSystem;

    protected config: LevelConfig;
    protected map!: Phaser.Tilemaps.Tilemap;
    protected layers: { [key: string]: Phaser.Tilemaps.TilemapLayer } = {};
    protected collectibles: Phaser.GameObjects.Group;
    protected score: number = 0;
    protected isLevelComplete: boolean = false;
    protected isPaused: boolean = false;

    constructor(config: LevelConfig) {
        super({ key: config.name });
        this.config = config;
        this.collectibles = this.add.group();
        this.questSystem = new QuestSystem();
    }

    public create(): void {
        this.createLevel();
        this.createPlayer();
        this.createManagers();
        this.createCollectibles();
        this.setupNPCs();
        this.setupPowerUps();
        this.setupCamera();
        this.setupInput();
        this.setupCollisions();
        this.setupAudio();
        // Add default quest (can be overridden in child scenes)
        this.questSystem.addQuest({
            id: 'main',
            description: 'Complete the main objective!',
            completed: false,
            condition: () => false
        });
        this.questSystem.setActiveQuest('main');
    }

    protected createLevel(): void {
        // Create tilemap
        this.map = this.make.tilemap({ key: this.config.tilemap });
        
        // Add tilesets
        this.config.tilesets.forEach(tileset => {
            this.map.addTilesetImage(tileset.name, tileset.key);
        });

        // Create layers (to be implemented by child classes)
        this.createLayers();

        // Set collision layers (to be implemented by child classes)
        this.setCollisionLayers();
    }

    protected abstract createLayers(): void;
    protected abstract setCollisionLayers(): void;

    protected createPlayer(): void {
        this.player = new Player(
            this,
            this.config.startPosition.x,
            this.config.startPosition.y
        );
    }

    protected createManagers(): void {
        this.npcManager = new NPCManager(this);
        this.powerUpManager = new PowerUpManager(this);
    }

    protected createCollectibles(): void {
        if (!this.config.collectibles) return;

        this.config.collectibles.forEach(collectible => {
            const sprite = this.add.sprite(
                collectible.position.x,
                collectible.position.y,
                collectible.type
            );
            this.collectibles.add(sprite);
            sprite.setData('points', collectible.points);
        });
    }

    protected setupNPCs(): void {
        if (!this.config.npcs) return;

        this.config.npcs.forEach(npc => {
            this.npcManager.spawnNPC({
                type: npc.type,
                x: npc.position.x,
                y: npc.position.y,
                hasFlashlight: npc.hasFlashlight
            });
        });
    }

    protected setupPowerUps(): void {
        if (!this.config.powerUps) return;

        this.config.powerUps.forEach(powerUp => {
            this.powerUpManager.createPowerUp(
                powerUp.type,
                powerUp.position.x,
                powerUp.position.y
            );
        });
    }

    protected setupCamera(): void {
        // Configure camera to follow player
        this.cameras.main.startFollow(this.player);
        this.cameras.main.setZoom(1);
        this.cameras.main.setBounds(
            0, 0,
            this.map.widthInPixels,
            this.map.heightInPixels
        );
    }

    protected setupInput(): void {
        // Keyboard input for movement
        const keyboard = this.input.keyboard;
        if (!keyboard) return;

        keyboard.on('keydown-ESC', () => {
            this.togglePause();
        });
    }

    protected setupCollisions(): void {
        // Collisions with collectibles
        this.physics.add.overlap(
            this.player,
            this.collectibles,
            this.handleCollectibleCollision,
            undefined,
            this
        );
    }

    protected setupAudio(): void {
        // Background music
        if (this.config.music) {
            this.sound.play(this.config.music, {
                loop: true,
                volume: 0.5
            });
        }

        // Ambient sounds
        if (this.config.ambientSounds) {
            this.config.ambientSounds.forEach(sound => {
                this.sound.play(sound, {
                    loop: true,
                    volume: 0.3
                });
            });
        }
    }

    protected handleCollectibleCollision(_player: any, _collectible: any): void {
        const collectible = _collectible as Phaser.GameObjects.Sprite;
        const points = collectible.getData('points');
        this.score += points;
        
        // Play collection sound and show score popup
        this.sound.play('collect');
        this.showScorePopup(points, collectible.x, collectible.y);
        
        // Remove the collectible
        this.collectibles.remove(collectible, true, true);

        // Check if level is complete
        if (this.collectibles.getLength() === 0) {
            this.completeLevelWithDelay();
        }
    }

    protected showScorePopup(points: number, x: number, y: number): void {
        const pointsText = this.add.text(x, y, `+${points}`, {
            fontSize: '20px',
            color: '#FFD700'
        });

        this.tweens.add({
            targets: pointsText,
            y: y - 50,
            alpha: 0,
            duration: 1000,
            onComplete: () => pointsText.destroy()
        });
    }

    protected completeLevelWithDelay(): void {
        if (this.isLevelComplete) return;
        
        this.isLevelComplete = true;
        this.time.delayedCall(1000, () => {
            this.levelComplete();
        });
    }

    protected abstract levelComplete(): void;

    protected togglePause(): void {
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.physics.pause();
            // Show pause menu (to be implemented)
        } else {
            this.physics.resume();
            // Hide pause menu (to be implemented)
        }
    }

    public update(time: number, delta: number): void {
        if (this.isPaused) return;

        // Get input
        const keyboard = this.input.keyboard;
        if (!keyboard) return;

        const cursors = keyboard.createCursorKeys();
        const movement = {
            x: (cursors.left.isDown ? -1 : 0) + (cursors.right.isDown ? 1 : 0),
            y: (cursors.up.isDown ? -1 : 0) + (cursors.down.isDown ? 1 : 0)
        };

        // Handle stealth and swimming controls
        const isStealthPressed = keyboard.addKey('SHIFT').isDown;
        const isSpacePressed = keyboard.addKey('SPACE').isDown;

        // Handle diving when in water
        if (keyboard.checkDown(keyboard.addKey('SPACE'), 250)) {
            if (this.player.getPlayerState() === PlayerState.SWIMMING) {
                this.player.dive();
            } else if (this.player.getPlayerState() === PlayerState.DIVING) {
                this.player.surfaceFromDive();
            }
        }

        // Update player
        this.player.update(movement, isStealthPressed);

        // Update managers
        this.npcManager.update(time, delta);
        this.powerUpManager.update(time, delta);

        // Check for power-up activation
        if (keyboard.checkDown(keyboard.addKey('Q'), 250)) {
            this.powerUpManager.activatePowerUp(PowerUpType.SPEED_QUACK);
        }
        if (keyboard.checkDown(keyboard.addKey('E'), 250)) {
            this.powerUpManager.activatePowerUp(PowerUpType.STEALTH_FEATHERS);
        }
        if (keyboard.checkDown(keyboard.addKey('R'), 250)) {
            this.powerUpManager.activatePowerUp(PowerUpType.SNOOZE_BOMB);
        }

    // Update quests
    this.questSystem.checkQuests({ scene: this, player: this.player });

        // Update level-specific logic
        this.updateLevel(time, delta);
    }

    protected abstract updateLevel(time: number, delta: number): void;
}
