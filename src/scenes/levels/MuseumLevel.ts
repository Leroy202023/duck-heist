import { BaseLevelScene } from '../BaseLevelScene';
import { Guard, GuardState } from '../../entities/Guard';
import { PowerUpType } from '../../entities/PowerUp';
import { ParticleManager } from '../../managers/ParticleManager';

export class MuseumLevel extends BaseLevelScene {
    private particleManager!: ParticleManager;
    private wallsGroup!: Phaser.Physics.Arcade.StaticGroup;
    private decorGroup!: Phaser.Physics.Arcade.StaticGroup;
    private artGroup!: Phaser.Physics.Arcade.StaticGroup;
    private securityGroup!: Phaser.Physics.Arcade.StaticGroup;
    private laserGroup!: Phaser.Physics.Arcade.StaticGroup;
    private powerUpGroup!: Phaser.Physics.Arcade.Group;
    private guards: Guard[] = [];

    constructor() {
        super({
            name: 'MuseumLevel',
            tilemap: 'museum_tilemap',
            tilesets: [
                { name: 'museum_tiles', key: 'museum_tiles' }
            ],
            startPosition: { x: 100, y: 100 },
            background: 'museum_background',
            music: 'museum_theme',
            ambientSounds: ['museum_ambient', 'footsteps']
        });
    }

    protected createLayers(): void {
        // Initialize physics groups
        this.wallsGroup = this.physics.add.staticGroup();
        this.decorGroup = this.physics.add.staticGroup();
        this.artGroup = this.physics.add.staticGroup();
        this.securityGroup = this.physics.add.staticGroup();
        this.laserGroup = this.physics.add.staticGroup();
        this.powerUpGroup = this.physics.add.group();

        // Create main layers from tilemap
        const background = this.map.createLayer('Background', this.config.tilesets[0].name);
        const walls = this.map.createLayer('Walls', this.config.tilesets[0].name);
        const decor = this.map.createLayer('Decor', this.config.tilesets[0].name);

        if (!background || !walls || !decor) {
            throw new Error('Failed to create tilemap layers');
        }

        this.layers.background = background;
        this.layers.walls = walls;
        this.layers.decor = decor;

        // Create gallery layout
        this.createGalleryLayout();
    }

    private createGalleryLayout(): void {
        // Exhibition rooms
        const rooms = [
            { x: 200, y: 200, width: 400, height: 300 },
            { x: 700, y: 200, width: 400, height: 300 },
            { x: 200, y: 600, width: 400, height: 300 },
            { x: 700, y: 600, width: 400, height: 300 }
        ];

        rooms.forEach(room => {
            // Room walls
            this.createWalls(room);
            
            // Add artworks
            this.createArtworks(room);
            
            // Add security measures
            this.createSecurity(room);
        });
    }

    private createWalls(room: { x: number; y: number; width: number; height: number }): void {
        const walls = [
            // Room borders
            { x: room.x, y: room.y, width: room.width, height: 10 },
            { x: room.x, y: room.y + room.height, width: room.width, height: 10 },
            { x: room.x, y: room.y, width: 10, height: room.height },
            { x: room.x + room.width, y: room.y, width: 10, height: room.height }
        ];

        walls.forEach(wall => {
            const rect = this.add.rectangle(wall.x, wall.y, wall.width, wall.height, 0x666666);
            this.physics.add.existing(rect, true);
            this.wallsGroup.add(rect);
        });
    }

    private createArtworks(room: { x: number; y: number; width: number; height: number }): void {
        const artPositions = [
            { x: room.x + 100, y: room.y + 20 },
            { x: room.x + 300, y: room.y + 20 },
            { x: room.x + 20, y: room.y + 150 },
            { x: room.x + room.width - 20, y: room.y + 150 }
        ];

        artPositions.forEach(pos => {
            const artwork = this.add.sprite(pos.x, pos.y, 'artwork');
            artwork.setData('value', Phaser.Math.Between(1000, 5000));
            this.artGroup.add(artwork);
            
            // Add sparkle effect
            this.particleManager.createSparkleEffect(pos.x, pos.y, 0xFFD700);
        });
    }

    private createSecurity(room: { x: number; y: number; width: number; height: number }): void {
        // Security cameras
        const cameras = [
            { x: room.x + 20, y: room.y + 20, angle: 45 },
            { x: room.x + room.width - 20, y: room.y + 20, angle: 135 }
        ];

        cameras.forEach(cam => {
            this.createSecurityCamera(cam.x, cam.y, cam.angle);
        });

        // Laser grid
        if (Math.random() > 0.5) {
            this.createLaserGrid(
                room.x + room.width / 4,
                room.y + room.height / 2,
                room.width / 2,
                20
            );
        }

        // Guard patrol
        const guard = new Guard(this, room.x + room.width / 2, room.y + room.height / 2, [
            new Phaser.Math.Vector2(room.x + 50, room.y + 50),
            new Phaser.Math.Vector2(room.x + room.width - 50, room.y + 50),
            new Phaser.Math.Vector2(room.x + room.width - 50, room.y + room.height - 50),
            new Phaser.Math.Vector2(room.x + 50, room.y + room.height - 50)
        ]);

        this.guards.push(guard);
    }

    private createSecurityCamera(x: number, y: number, angle: number): void {
        const base = this.add.rectangle(x, y, 20, 20, 0x333333);
        
        const vision = this.add.triangle(x, y, 
            0, 0,
            -30, 100,
            30, 100,
            0xff0000, 0.2);
        
        vision.setOrigin(0.5, 0);
        vision.setRotation(Phaser.Math.DegToRad(angle));

        this.physics.add.existing(vision, true);
        this.securityGroup.add(vision);

        this.tweens.add({
            targets: vision,
            rotation: Phaser.Math.DegToRad(angle - 45),
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    private createLaserGrid(x: number, y: number, width: number, height: number): void {
        const container = this.add.container(x, y);

        // Create laser beams
        const spacing = 20;
        const count = Math.floor(width / spacing);

        for (let i = 0; i < count; i++) {
            const beam = this.add.rectangle(i * spacing, 0, 2, height, 0xff0000);
            container.add(beam);

            this.tweens.add({
                targets: beam,
                alpha: 0.5,
                duration: 1000,
                yoyo: true,
                repeat: -1,
                delay: i * 100
            });
        }

        // Add hitbox
        const hitbox = this.add.rectangle(x, y, width, height);
        this.physics.add.existing(hitbox, true);
        this.laserGroup.add(hitbox);
    }

    protected setCollisionLayers(): void {
        this.layers.walls.setCollisionByProperty({ collides: true });

        this.physics.add.collider(this.player, this.layers.walls);
        this.physics.add.collider(this.player, this.wallsGroup);
        this.physics.add.collider(this.player, this.decorGroup);
        
        this.physics.add.overlap(this.player, this.artGroup, this.handleArtInteraction, undefined, this);
        this.physics.add.overlap(this.player, this.securityGroup, this.handleSecurityDetection, undefined, this);
        this.physics.add.overlap(this.player, this.laserGroup, this.handleLaserContact, undefined, this);
        this.physics.add.overlap(this.player, this.powerUpGroup, this.handlePowerUpCollect, undefined, this);
    }

    private handleArtInteraction(player: any, art: any): void {
        if (this.powerUpManager.hasPowerUp(PowerUpType.LOCK_MASTERY)) {
            const value = art.getData('value');
            this.score += value;
            this.particleManager.createSparkleEffect(art.x, art.y, 0xFFD700);
            this.sound.play('collect');
            art.destroy();

            // Check if all art is collected
            if (this.artGroup.getLength() === 0) {
                this.levelComplete();
            }
        }
    }

    private handleSecurityDetection(player: any, detector: any): void {
        if (!this.powerUpManager.hasPowerUp(PowerUpType.STEALTH)) {
            this.scene.get('UIScene').events.emit('message', 'Security Alert!');
            
            // Alert nearby guards
            this.guards.forEach(guard => {
                const distance = Phaser.Math.Distance.Between(
                    detector.x, detector.y,
                    guard.x, guard.y
                );
                if (distance < 300) {
                    guard['currentState'] = GuardState.ALERT;
                }
            });
        }
    }

    private handleLaserContact(player: any, laser: any): void {
        if (!this.player.isInvincible()) {
            this.scene.get('UIScene').events.emit('message', 'Laser Detected!');
            this.scene.restart();
        }
    }

    private handlePowerUpCollect(player: any, powerUp: any): void {
        const type = powerUp.getData('type') as PowerUpType;
        this.powerUpManager.addPowerUp(type);
        this.particleManager.createSparkleEffect(powerUp.x, powerUp.y, 0xFFD700);
        powerUp.destroy();
    }

    protected levelComplete(): void {
        // Stop all guards
        this.guards.forEach(guard => {
            guard['currentState'] = GuardState.PATROL;
        });
        
        // Show victory message and effects
        this.scene.get('UIScene').events.emit('message', 'Museum Heist Complete!');
        
        // Create celebratory particle effects
        this.particleManager.createEffect({
            x: this.player.x,
            y: this.player.y,
            key: 'confetti',
            lifespan: 2000,
            quantity: 50,
            scale: { start: 1, end: 0 },
            speed: { min: -200, max: 200 },
            tint: [0xFFD700, 0x00FF00, 0x0000FF]
        });
        
        // Play victory sound
        this.sound.play('victory_jingle');
        
        // Transition to victory scene after delay
        this.time.delayedCall(2000, () => {
            this.scene.start('VictoryScene', { score: this.score });
        });
    }

    protected updateLevel(time: number, delta: number): void {
        // Update guards
        this.guards.forEach(guard => {
            guard.update(time, delta);
            if (guard['currentState'] === GuardState.ALERT || guard['currentState'] === GuardState.CHASE) {
                this.particleManager.createAlertEffect(guard.x, guard.y);
            }
        });
    }

    destroy(): void {
        this.particleManager.destroy();
        this.guards.forEach(guard => {
            guard.destroy();
        });
    }
}
