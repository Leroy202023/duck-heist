import { BaseLevelScene, LevelConfig } from '../BaseLevelScene';
import { PowerUpType } from '../../entities/PowerUp';
import { Collectible, ItemRarity, ItemProperties } from '../../entities/Collectible';
import { HUD } from '../../components/ui/HUD';

interface PathNode {
    x: number;
    y: number;
    connections: PathNode[];
}

export class ParkLevel extends BaseLevelScene {
    private patrolPaths: PathNode[] = [];
    private trees: Phaser.GameObjects.Image[] = [];
    private benches: Phaser.GameObjects.Image[] = [];
    private hud?: HUD;

    constructor() {
        const config: LevelConfig = {
            name: 'ParkLevel',
            tilemap: 'park_map',
            tilesets: [
                { name: 'grass_tiles', key: 'grass_tileset' },
                { name: 'park_tiles', key: 'park_tileset' },
                { name: 'decoration_tiles', key: 'decoration_tileset' }
            ],
            startPosition: { x: 200, y: 600 },
            background: 'park_background',
            music: 'park_music',
            ambientSounds: ['birds_chirping', 'leaves_rustling'],
            npcs: [
                {
                    type: 'guard',
                    position: { x: 600, y: 600 },
                    hasFlashlight: true,
                    patrolPath: [
                        { x: 600, y: 600 },
                        { x: 1000, y: 600 },
                        { x: 1000, y: 200 },
                        { x: 600, y: 200 }
                    ]
                },
                {
                    type: 'dog',
                    position: { x: 600, y: 600 },
                    patrolPath: [
                        { x: 600, y: 600 },
                        { x: 1000, y: 600 },
                        { x: 1000, y: 1000 },
                        { x: 600, y: 1000 }
                    ]
                }
            ],
            powerUps: [
                { type: PowerUpType.SNOOZE_BOMB, position: { x: 800, y: 400 } },
                { type: PowerUpType.STEALTH_FEATHERS, position: { x: 800, y: 800 } }
            ]
        };
        super(config);
    }


    create() {
        super.create();

        // Create HUD
        this.hud = new HUD(this, {
            showHealth: true,
            showPowerUps: true,
            showItems: true,
            showObjectives: true
        });

        // Create park layout
        this.createParkLayout();
        // Add environmental elements
        this.addEnvironmentalElements();
        // Add collectibles
        this.addCollectibles();
        // Setup patrol paths
        this.setupPatrolPaths();

        // Add quest: Steal the Lost Watch
        this.questSystem.addQuest({
            id: 'park_steal_watch',
            description: 'Steal the Lost Watch without being seen.',
            completed: false,
            condition: (ctx: any) => {
                // Check if Lost Watch collectible is gone
                return ctx.scene.collectibles.getChildren().findIndex((c: any) => c.getData('name') === 'Lost Watch') === -1;
            }
        });
        this.questSystem.setActiveQuest('park_steal_watch');
    }

    private createParkLayout(): void {
        // Create grass background
        this.add.tileSprite(0, 0, 1600, 1200, 'grass')
            .setOrigin(0, 0)
            .setDepth(0);

        // Create paths
        const pathGraphics = this.add.graphics();
        pathGraphics.lineStyle(20, 0xcccccc);
        
        // Main path
        pathGraphics.beginPath();
        pathGraphics.moveTo(200, 600);
        pathGraphics.lineTo(1400, 600);
        pathGraphics.stroke();

        // Vertical paths
        pathGraphics.beginPath();
        pathGraphics.moveTo(600, 200);
        pathGraphics.lineTo(600, 1000);
        pathGraphics.moveTo(1000, 200);
        pathGraphics.lineTo(1000, 1000);
        pathGraphics.stroke();

        // Create path nodes for NPC navigation
        this.createPathNodes();
    }

    private createPathNodes(): void {
        // Create nodes at path intersections
        const nodes: PathNode[] = [
            { x: 600, y: 600, connections: [] },  // Center-left
            { x: 1000, y: 600, connections: [] }, // Center-right
            { x: 600, y: 200, connections: [] },  // Top-left
            { x: 1000, y: 200, connections: [] }, // Top-right
            { x: 600, y: 1000, connections: [] }, // Bottom-left
            { x: 1000, y: 1000, connections: [] } // Bottom-right
        ];

        // Connect nodes
        nodes[0].connections = [nodes[1], nodes[2], nodes[4]]; // Center-left
        nodes[1].connections = [nodes[0], nodes[3], nodes[5]]; // Center-right
        nodes[2].connections = [nodes[0], nodes[3]]; // Top-left
        nodes[3].connections = [nodes[1], nodes[2]]; // Top-right
        nodes[4].connections = [nodes[0], nodes[5]]; // Bottom-left
        nodes[5].connections = [nodes[1], nodes[4]]; // Bottom-right

        this.patrolPaths = nodes;
    }

    private addEnvironmentalElements(): void {
        // Add trees
        const treePositions = [
            { x: 300, y: 300 }, { x: 900, y: 300 }, { x: 1300, y: 300 },
            { x: 300, y: 900 }, { x: 900, y: 900 }, { x: 1300, y: 900 }
        ];

        treePositions.forEach(pos => {
            const tree = this.add.image(pos.x, pos.y, 'tree')
                .setDepth(pos.y);
            this.trees.push(tree);
        });

        // Add benches
        const benchPositions = [
            { x: 500, y: 550 }, { x: 1100, y: 550 },
            { x: 500, y: 650 }, { x: 1100, y: 650 }
        ];

        benchPositions.forEach(pos => {
            const bench = this.add.image(pos.x, pos.y, 'bench')
                .setDepth(pos.y);
            this.benches.push(bench);
        });
    }

    private addCollectibles(): void {
        // Add bread crumbs along the paths
        const breadPositions = [
            { x: 600, y: 400 }, { x: 800, y: 600 }, { x: 1000, y: 400 },
            { x: 600, y: 800 }, { x: 800, y: 600 }, { x: 1000, y: 800 }
        ];

        breadPositions.forEach(pos => {
            const breadProps: ItemProperties = {
                name: 'Bread Crumb',
                value: 5,
                rarity: ItemRarity.COMMON,
                description: 'A tasty bread crumb left by park visitors'
            };
            
            new Collectible(this, pos.x, pos.y, 'bread', breadProps);
        });

        // Add special items near benches
        const specialItems = [
            { x: 500, y: 570, name: 'Lost Watch', value: 100, rarity: ItemRarity.RARE },
            { x: 1100, y: 630, name: 'Shiny Coin', value: 50, rarity: ItemRarity.UNCOMMON }
        ];

        specialItems.forEach(item => {
            const itemProps: ItemProperties = {
                name: item.name,
                value: item.value,
                rarity: item.rarity,
                description: `A valuable ${item.name} dropped by a park visitor`
            };
            
            new Collectible(this, item.x, item.y, 'special_item', itemProps);
        });
    }

    private setupPatrolPaths(): void {
        // Add invisible walls along paths
        const pathEdges = this.add.graphics();
        pathEdges.lineStyle(2, 0x000000, 0);
        
        // Horizontal paths
        pathEdges.beginPath();
        pathEdges.moveTo(200, 590);
        pathEdges.lineTo(1400, 590);
        pathEdges.moveTo(200, 610);
        pathEdges.lineTo(1400, 610);
        
        // Vertical paths
        pathEdges.beginPath();
        pathEdges.moveTo(590, 200);
        pathEdges.lineTo(590, 1000);
        pathEdges.moveTo(610, 200);
        pathEdges.lineTo(610, 1000);
        
        pathEdges.moveTo(990, 200);
        pathEdges.lineTo(990, 1000);
        pathEdges.moveTo(1010, 200);
        pathEdges.lineTo(1010, 1000);
        
        // Add path edges to collision system
        // (collisionManager not used)
    }

    protected createLayers(): void {
        // Create tilemap layers
        const ground = this.map.createLayer('Ground', ['grass_tiles', 'park_tiles']);
        const paths = this.map.createLayer('Paths', 'park_tiles');
        const objects = this.map.createLayer('Objects', 'decoration_tiles');

        if (!ground || !paths || !objects) {
            throw new Error('Failed to create tilemap layers');
        }

        this.layers.ground = ground;
        this.layers.paths = paths;
        this.layers.objects = objects;

        // Create park layout
        this.createParkLayout();
        
        // Add environmental elements
        this.addEnvironmentalElements();
        
        // Setup patrol paths
        this.setupPatrolPaths();
    }

    protected setCollisionLayers(): void {
        // Set collision for objects layer and paths edges
        this.layers.objects.setCollisionByProperty({ solid: true });

        // Add collision for paths edges
        const pathEdges = this.add.graphics();
        pathEdges.lineStyle(2, 0x000000, 0);
        
        // Create collision bodies for path edges
        const addPathCollision = (x1: number, y1: number, x2: number, y2: number) => {
            const line = new Phaser.Geom.Line(x1, y1, x2, y2);
            const length = Phaser.Geom.Line.Length(line);
            const angle = Phaser.Geom.Line.Angle(line);
            
            const body = this.add.rectangle(
                (x1 + x2) / 2,
                (y1 + y2) / 2,
                length,
                10
            );
            this.physics.add.existing(body, true);
            body.setRotation(angle);
        };

        // Add path edge collisions
        addPathCollision(200, 590, 1400, 590);
        addPathCollision(200, 610, 1400, 610);
        addPathCollision(590, 200, 590, 1000);
        addPathCollision(610, 200, 610, 1000);
        addPathCollision(990, 200, 990, 1000);
        addPathCollision(1010, 200, 1010, 1000);

        // Add collision handlers
        this.physics.add.collider(this.player, this.layers.objects);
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
        levelManager.updateLevelScore('ParkLevel', levelScore, grade);
        levelManager.unlockNextLevel();

        // Show level complete screen
        this.scene.pause();
        this.scene.launch('VictoryScene', {
            score: levelScore,
            nextLevel: 'FarmLevel'
        });
    }


    protected updateLevel(time: number, delta: number): void {
        // Update HUD
        if (this.hud && this.player) {
            this.hud.updateHealth(this.player.getHealth());
            this.hud.updateObjective(this.questSystem.getActiveQuest()?.description ?? '');
        }

        // Handle bench interactions
        this.benches.forEach(bench => {
            const distance = Phaser.Math.Distance.Between(
                this.player.x, this.player.y,
                bench.x, bench.y
            );

            if (distance < 50) {
                // Show interaction prompt
                if (!bench.getData('prompt')) {
                    const prompt = this.add.text(
                        bench.x,
                        bench.y - 40,
                        'Press SPACE to rest',
                        { fontSize: '16px', backgroundColor: '#000000' }
                    );
                    bench.setData('prompt', prompt);
                }

                // Handle bench interaction
                if (this.input.keyboard?.checkDown(
                    this.input.keyboard.addKey('SPACE'),
                    250
                )) {
                    this.playerRestOnBench(bench);
                }
            } else if (bench.getData('prompt')) {
                bench.getData('prompt').destroy();
                bench.setData('prompt', null);
            }
        });
    }

    private playerRestOnBench(bench: Phaser.GameObjects.Image): void {
        if (!this.player.getData('resting')) {
            // Start resting
            this.player.setData('resting', true);
            this.player.setVelocity(0, 0);
            
            // Heal or recharge power-ups here
            
            // Show resting effect
            const particles = this.add.particles(bench.x, bench.y - 20, 'rest_particle', {
                speed: { min: 20, max: 40 },
                scale: { start: 1, end: 0 },
                alpha: { start: 0.5, end: 0 },
                lifespan: 1000,
                frequency: 100,
                emitting: true
            });

            // Stop resting after a delay
            this.time.delayedCall(2000, () => {
                this.player.setData('resting', false);
                particles.destroy();
            });
        }
    }
}
