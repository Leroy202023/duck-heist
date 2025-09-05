import { BaseLevelScene, LevelConfig } from '../BaseLevelScene';
import { PowerUpType } from '../../entities/PowerUp';
import { Collectible, ItemRarity, ItemProperties } from '../../entities/Collectible';
import { HUD } from '../../components/ui/HUD';

export class UrbanLevel extends BaseLevelScene {
    private hud?: HUD;
    private buildings: Phaser.GameObjects.Image[] = [];
    private streets: Phaser.GameObjects.Image[] = [];
    private alleys: Phaser.GameObjects.Image[] = [];

    constructor() {
        const config: LevelConfig = {
            name: 'UrbanLevel',
            tilemap: 'urban_map',
            tilesets: [
                { name: 'urban_tiles', key: 'urban_tileset' },
                { name: 'street_tiles', key: 'street_tileset' },
                { name: 'decoration_tiles', key: 'decoration_tileset' }
            ],
            startPosition: { x: 400, y: 400 },
            background: 'urban_background',
            music: 'urban_music',
            ambientSounds: ['traffic_noise', 'city_ambience'],
            npcs: [
                {
                    type: 'guard',
                    position: { x: 900, y: 500 },
                    patrolPath: [
                        { x: 900, y: 500 },
                        { x: 1300, y: 500 },
                        { x: 1300, y: 900 },
                        { x: 900, y: 900 }
                    ]
                },
                {
                    type: 'dog',
                    position: { x: 600, y: 800 },
                    patrolPath: [
                        { x: 600, y: 800 },
                        { x: 1000, y: 800 },
                        { x: 1000, y: 1200 },
                        { x: 600, y: 1200 }
                    ]
                }
            ],
            powerUps: [
                { type: PowerUpType.STEALTH_FEATHERS, position: { x: 1200, y: 700 } },
                { type: PowerUpType.SNOOZE_BOMB, position: { x: 800, y: 1100 } }
            ]
        };
        super(config);
    }


    create() {
        super.create();
        this.hud = new HUD(this, {
            showHealth: true,
            showPowerUps: true,
            showItems: true,
            showObjectives: true
        });
        this.createUrbanLayout();
        this.addEnvironmentalElements();
        this.addCollectibles();

        // Add quest: Steal the Smartphone
        this.questSystem.addQuest({
            id: 'urban_steal_phone',
            description: 'Steal the Smartphone and escape the city.',
            completed: false,
            condition: (ctx: any) => {
                // Check if Smartphone collectible is gone
                return ctx.scene.collectibles.getChildren().findIndex((c: any) => c.getData('name') === 'Smartphone') === -1;
            }
        });
        this.questSystem.setActiveQuest('urban_steal_phone');
    }

    private createUrbanLayout(): void {
        // Add buildings
        this.buildings.push(this.add.image(500, 500, 'building').setDepth(1));
        this.buildings.push(this.add.image(1200, 500, 'building').setDepth(1));
        // Add streets
        for (let i = 0; i < 4; i++) {
            this.streets.push(this.add.image(700 + i * 150, 900, 'street').setDepth(0));
        }
        // Add alleys
        for (let i = 0; i < 3; i++) {
            this.alleys.push(this.add.image(600 + i * 200, 1200, 'alley').setDepth(2));
        }
    }

    private addEnvironmentalElements(): void {
        // Add trash cans
        for (let i = 0; i < 5; i++) {
            this.add.image(600 + i * 120, 700, 'trash_can').setDepth(1);
        }
    }

    private addCollectibles(): void {
        // Add coins
        for (let i = 0; i < 8; i++) {
            const coinProps: ItemProperties = {
                name: 'Coin',
                value: 10,
                rarity: ItemRarity.COMMON,
                description: 'A shiny city coin.'
            };
            new Collectible(this, 700 + i * 100, 950, 'coin', coinProps);
        }
        // Add rare smartphone
        const phoneProps: ItemProperties = {
            name: 'Smartphone',
            value: 150,
            rarity: ItemRarity.RARE,
            description: 'A lost smartphone, valuable in the city.'
        };
        new Collectible(this, 1300, 900, 'smartphone', phoneProps);
    }

    protected createLayers(): void {
        // Create tilemap layers
        const ground = this.map.createLayer('Ground', ['urban_tiles', 'street_tiles']);
        const streets = this.map.createLayer('Streets', 'street_tiles');
        const objects = this.map.createLayer('Objects', 'decoration_tiles');

        if (!ground || !streets || !objects) {
            throw new Error('Failed to create tilemap layers');
        }

        this.layers.ground = ground;
        this.layers.streets = streets;
        this.layers.objects = objects;

        // Create urban layout
        this.createUrbanLayout();
        this.addEnvironmentalElements();
    }

    protected setCollisionLayers(): void {
        // Set collision for objects layer
        this.layers.objects.setCollisionByProperty({ solid: true });
        // Add collision handlers
        this.physics.add.collider(this.player, this.layers.objects);
    }


    protected updateLevel(time: number, delta: number): void {
        if (this.hud && this.player) {
            this.hud.updateHealth(this.player.getHealth());
            this.hud.updateObjective(this.questSystem.getActiveQuest()?.description ?? '');
        }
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
        levelManager.updateLevelScore('UrbanLevel', levelScore, grade);

        // Show level complete screen
        this.scene.pause();
        this.scene.launch('VictoryScene', {
            score: levelScore,
            nextLevel: null
        });
    }
}
