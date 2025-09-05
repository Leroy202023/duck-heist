import { BaseLevelScene, LevelConfig } from '../BaseLevelScene';
import { PowerUpType } from '../../entities/PowerUp';
import { Collectible, ItemRarity, ItemProperties } from '../../entities/Collectible';
import { PondEnvironment } from '../../environments/PondEnvironment';

export class PondLevel extends BaseLevelScene {
    private environment!: PondEnvironment;
    constructor() {
        const config: LevelConfig = {
            name: 'PondLevel',
            tilemap: 'pond_map',
            tilesets: [
                { name: 'pond_tiles', key: 'pond_tileset' },
                { name: 'water_tiles', key: 'water_tileset' },
                { name: 'decoration_tiles', key: 'decoration_tileset' }
            ],
            startPosition: { x: 100, y: 100 },
            background: 'pond_background',
            music: 'pond_music',
            ambientSounds: ['water_splash', 'birds_chirping'],
            npcs: [
                {
                    type: 'dog',
                    position: { x: 400, y: 300 },
                    patrolPath: [
                        { x: 400, y: 300 },
                        { x: 400, y: 500 },
                        { x: 600, y: 500 },
                        { x: 600, y: 300 }
                    ]
                },
                {
                    type: 'guard',
                    position: { x: 700, y: 200 },
                    hasFlashlight: true,
                    patrolPath: [
                        { x: 700, y: 200 },
                        { x: 900, y: 200 },
                        { x: 900, y: 400 },
                        { x: 700, y: 400 }
                    ]
                }
            ],
            powerUps: [
                { type: PowerUpType.SPEED_QUACK, position: { x: 200, y: 400 } },
                { type: PowerUpType.STEALTH_FEATHERS, position: { x: 800, y: 300 } }
            ]
        };
        super(config);
    }


    create() {
        super.create();

        // Create environment
        this.environment = new PondEnvironment(this);
        this.environment.create();

        // Add collectibles
        this.addCollectibles();

        // Add quest: Collect all bread pieces and coins
        this.questSystem.addQuest({
            id: 'pond_collect_all',
            description: 'Collect all bread pieces and shiny coins in the pond.',
            completed: false,
            condition: (ctx: any) => ctx.scene.collectibles.getLength() === 0
        });
        this.questSystem.setActiveQuest('pond_collect_all');
    }



    private addCollectibles(): void {
        // Add bread pieces
        for (let i = 0; i < 5; i++) {
            const x = Phaser.Math.Between(250, 950);
            const y = Phaser.Math.Between(250, 750);
            
            const breadProps: ItemProperties = {
                name: 'Bread Piece',
                value: 10,
                rarity: ItemRarity.COMMON,
                description: 'A tasty piece of bread'
            };
            
            new Collectible(this, x, y, 'bread', breadProps);
        }

        // Add shiny objects
        for (let i = 0; i < 3; i++) {
            const x = Phaser.Math.Between(250, 950);
            const y = Phaser.Math.Between(250, 750);
            
            const shinyProps: ItemProperties = {
                name: 'Shiny Coin',
                value: 50,
                rarity: ItemRarity.UNCOMMON,
                description: 'A sparkling coin at the bottom of the pond'
            };
            
            new Collectible(this, x, y, 'coin', shinyProps);
        }
    }

    protected createLayers(): void {
        // Environment handles layer creation
    }

    protected setCollisionLayers(): void {
        // Environment handles collision setup for its layers
        const collisionLayers = this.environment.getCollisionLayers();
        
        // Add collision handlers
        this.physics.add.collider(this.player, collisionLayers);
    }


    protected levelComplete(): void {
        // Calculate score (example stats, replace with actual game stats)
        const ScoreManager = require('../../systems/ScoreManager').ScoreManager;
        const LevelManager = require('../../systems/LevelManager').LevelManager;
        const scoreManager = new ScoreManager();
        const levelManager = new LevelManager();

        // Example stats, replace with actual game stats
        const stats = {
            detections: 0,
            powerUpsCollected: 2,
            timeElapsed: Math.floor(this.time.now / 1000),
            stealthPercentage: 1.0
        };
        const levelScore = scoreManager.calculateScore(stats);
        const grade = scoreManager.getGrade(levelScore.total);

        // Update progress
        levelManager.updateLevelScore('PondLevel', levelScore, grade);
        levelManager.unlockNextLevel();

        // Show level complete screen
        this.scene.pause();
        this.scene.launch('VictoryScene', {
            score: levelScore,
            nextLevel: 'ParkLevel'
        });
    }


    protected updateLevel(time: number, delta: number): void {
        // Update environment
        this.environment.update(time, delta);

        // Handle environment interactions
        this.environment.handleEnvironmentInteractions(this.player);

        // Update player physics based on environment
        this.environment.modifyPlayerPhysics(this.player);

        // Update HUD objective (if HUD exists)
        if ((this as any).hud) {
            (this as any).hud.updateObjective(this.questSystem.getActiveQuest()?.description ?? '');
        }
    }
}
