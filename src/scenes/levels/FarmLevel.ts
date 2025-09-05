import { BaseLevelScene, LevelConfig } from '../BaseLevelScene';
import { PowerUpType } from '../../entities/PowerUp';
import { Collectible, ItemRarity, ItemProperties } from '../../entities/Collectible';
import { HUD } from '../../components/ui/HUD';

export class FarmLevel extends BaseLevelScene {
    private hud?: HUD;
    private barns: Phaser.GameObjects.Image[] = [];
    private crops: Phaser.GameObjects.Image[] = [];
    private fences: Phaser.GameObjects.Image[] = [];


    constructor() {
        const config: LevelConfig = {
            name: 'FarmLevel',
            tilemap: 'farm_map',
            tilesets: [
                { name: 'farm_tiles', key: 'farm_tileset' },
                { name: 'crop_tiles', key: 'crop_tileset' },
                { name: 'decoration_tiles', key: 'decoration_tileset' }
            ],
            startPosition: { x: 300, y: 900 },
            background: 'farm_background',
            music: 'farm_music',
            ambientSounds: ['chickens_clucking', 'tractor_running'],
            npcs: [
                {
                    type: 'guard',
                    position: { x: 800, y: 600 },
                    patrolPath: [
                        { x: 800, y: 600 },
                        { x: 1200, y: 600 },
                        { x: 1200, y: 900 },
                        { x: 800, y: 900 }
                    ]
                },
                {
                    type: 'dog',
                    position: { x: 500, y: 1000 },
                    patrolPath: [
                        { x: 500, y: 1000 },
                        { x: 900, y: 1000 },
                        { x: 900, y: 1200 },
                        { x: 500, y: 1200 }
                    ]
                }
            ],
            powerUps: [
                { type: PowerUpType.SPEED_QUACK, position: { x: 1000, y: 800 } },
                { type: PowerUpType.LOCK_MASTERY, position: { x: 1200, y: 1100 } }
            ]
        };
        super(config);
    }

    protected createLayers(): void {
        // Create tilemap layers
        const ground = this.map.createLayer('Ground', ['farm_tiles', 'crop_tiles']);
        const crops = this.map.createLayer('Crops', 'crop_tiles');
        const objects = this.map.createLayer('Objects', 'decoration_tiles');

        if (!ground || !crops || !objects) {
            throw new Error('Failed to create tilemap layers');
        }

        this.layers.ground = ground;
        this.layers.crops = crops;
        this.layers.objects = objects;

        // Create farm layout
        this.createFarmLayout();
        this.addEnvironmentalElements();
    }

    protected setCollisionLayers(): void {
        // Set collision for objects layer
        this.layers.objects.setCollisionByProperty({ solid: true });
        // Add collision handlers
        this.physics.add.collider(this.player, this.layers.objects);
    }


    create() {
        super.create();
        this.hud = new HUD(this, {
            showHealth: true,
            showPowerUps: true,
            showItems: true,
            showObjectives: true
        });
        this.createFarmLayout();
        this.addEnvironmentalElements();
        this.addCollectibles();

        // Add quest: Steal the Golden Pitchfork
        this.questSystem.addQuest({
            id: 'farm_steal_pitchfork',
            description: 'Steal the Golden Pitchfork without being caught.',
            completed: false,
            condition: (ctx: any) => {
                // Check if Golden Pitchfork collectible is gone
                return ctx.scene.collectibles.getChildren().findIndex((c: any) => c.getData('name') === 'Golden Pitchfork') === -1;
            }
        });
        this.questSystem.setActiveQuest('farm_steal_pitchfork');
    }

    private createFarmLayout(): void {
        // Add barns
        this.barns.push(this.add.image(400, 700, 'barn').setDepth(1));
        this.barns.push(this.add.image(1200, 700, 'barn').setDepth(1));
        // Add crops
        for (let i = 0; i < 5; i++) {
            this.crops.push(this.add.image(600 + i * 100, 1000, 'crops').setDepth(0));
        }
        // Add fences
        for (let i = 0; i < 8; i++) {
            this.fences.push(this.add.image(300 + i * 100, 1200, 'fence').setDepth(2));
        }
    }

    private addEnvironmentalElements(): void {
        // Add hay bales
        for (let i = 0; i < 4; i++) {
            this.add.image(500 + i * 200, 800, 'hay_bale').setDepth(1);
        }
    }

    private addCollectibles(): void {
        // Add eggs
        for (let i = 0; i < 6; i++) {
            const eggProps: ItemProperties = {
                name: 'Egg',
                value: 15,
                rarity: ItemRarity.COMMON,
                description: 'A fresh farm egg.'
            };
            new Collectible(this, 600 + i * 100, 950, 'egg', eggProps);
        }
        // Add golden pitchfork
        const pitchforkProps: ItemProperties = {
            name: 'Golden Pitchfork',
            value: 200,
            rarity: ItemRarity.LEGENDARY,
            description: 'A legendary pitchfork, prized by the farmer.'
        };
        new Collectible(this, 1200, 900, 'pitchfork', pitchforkProps);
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
        levelManager.updateLevelScore('FarmLevel', levelScore, grade);
        levelManager.unlockNextLevel();

        // Show level complete screen
        this.scene.pause();
        this.scene.launch('VictoryScene', {
            score: levelScore,
            nextLevel: 'UrbanLevel'
        });
    }
}
