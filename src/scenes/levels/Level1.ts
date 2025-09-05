import { GameScene } from '../GameScene';
import { Guard } from '../../entities/Guard';
import { PowerUpType } from '../../types/PowerUpType';

export class Level1 extends GameScene {
    private guards: Guard[] = [];
    private powerUpGroup!: Phaser.GameObjects.Group;
    private objectivesGroup!: Phaser.GameObjects.Group;
    private collectiblesGroup!: Phaser.GameObjects.Group;

    constructor() {
        super();
    }

    create(): void {
        // Create groups
        this.powerUpGroup = this.add.group();
        this.objectivesGroup = this.add.group();
        this.collectiblesGroup = this.add.group();

        // Set up physics for groups
        this.physics.add.group(this.powerUpGroup);
        this.physics.add.group(this.objectivesGroup);
        this.physics.add.group(this.collectiblesGroup);
        // Create the level layout
        this.createLevel();

        // Create guards with patrol paths
        this.createGuards();

        // Add collectibles and power-ups
        this.createCollectibles();

        // Add the safe/target
        this.createObjectives();

        // Start the UI scene
        this.scene.launch('UIScene');

        // Create level-specific message
        this.scene.get('UIScene').events.emit('message', 'Infiltrate the warehouse');
    }

    private createLevel(): void {
        // Create background
        this.add.rectangle(0, 0, 1600, 1200, 0x222222).setOrigin(0);

        // Create walls using physics rectangles
        const walls = [
            // Outer walls
            { x: 0, y: 0, width: 1600, height: 20 },
            { x: 0, y: 1180, width: 1600, height: 20 },
            { x: 0, y: 0, width: 20, height: 1200 },
            { x: 1580, y: 0, width: 20, height: 1200 },
            
            // Inner walls
            { x: 300, y: 200, width: 20, height: 400 },
            { x: 300, y: 600, width: 400, height: 20 },
            { x: 800, y: 200, width: 20, height: 800 },
            { x: 500, y: 400, width: 300, height: 20 }
        ];

        // Create wall objects
        walls.forEach(wall => {
            const rect = this.add.rectangle(wall.x, wall.y, wall.width, wall.height, 0x666666);
            this.physics.add.existing(rect, true);
        });
    }

    private createGuards(): void {
        // Create guards with patrol paths
        const guardData = [
            {
                x: 400,
                y: 300,
                path: [
                    { x: 400, y: 300 },
                    { x: 700, y: 300 },
                    { x: 700, y: 500 },
                    { x: 400, y: 500 }
                ]
            },
            {
                x: 900,
                y: 200,
                path: [
                    { x: 900, y: 200 },
                    { x: 1200, y: 200 },
                    { x: 1200, y: 600 },
                    { x: 900, y: 600 }
                ]
            }
        ];

        guardData.forEach(data => {
            const patrolPath = data.path.map(point => 
                new Phaser.Math.Vector2(point.x, point.y)
            );
            const guard = new Guard(this, data.x, data.y, patrolPath);
            this.guards.push(guard);
        });
    }

    private createCollectibles(): void {
        // Add power-ups
        const powerUps = [
            { x: 200, y: 200, type: PowerUpType.SPEED_BOOST },
            { x: 600, y: 800, type: PowerUpType.STEALTH },
            { x: 1000, y: 400, type: PowerUpType.LOCK_MASTERY }
        ];

        powerUps.forEach(powerUp => {
            const sprite = this.add.sprite(powerUp.x, powerUp.y, 'power-up');
            sprite.setData('type', powerUp.type);
            this.powerUpGroup.add(sprite);
        });
    }

    private createObjectives(): void {
        // Add the main safe
        const safe = this.add.sprite(1400, 600, 'safe');
        safe.setData('difficulty', 5);
        this.objectivesGroup.add(safe);

        // Add bonus collectibles
        const treasures = [
            { x: 200, y: 1000, value: 500 },
            { x: 1200, y: 200, value: 1000 },
            { x: 900, y: 900, value: 2000 }
        ];

        treasures.forEach(treasure => {
            const sprite = this.add.sprite(treasure.x, treasure.y, 'treasure');
            sprite.setData('value', treasure.value);
            this.collectiblesGroup.add(sprite);
        });
    }
}
