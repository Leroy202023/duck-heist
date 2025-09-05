import { BaseLevelScene } from '../BaseLevelScene';
import { Guard, GuardState } from '../../entities/Guard';
import { PowerUpType } from '../../entities/PowerUp';
import { ParticleEffect } from '../../managers/ParticleEffect';
import { ParticleManager } from '../../managers/ParticleManager';

export class BankLevel extends BaseLevelScene {
    private particleManager!: ParticleManager;
    private wallsGroup!: Phaser.Physics.Arcade.StaticGroup;
    private decorGroup!: Phaser.Physics.Arcade.StaticGroup;
    private coverGroup!: Phaser.Physics.Arcade.StaticGroup;
    private securityGroup!: Phaser.Physics.Arcade.StaticGroup;
    private hazardsGroup!: Phaser.Physics.Arcade.StaticGroup;
    private objectivesGroup!: Phaser.Physics.Arcade.StaticGroup;
    private powerUpGroup!: Phaser.Physics.Arcade.Group;
    private guards: Guard[] = [];

    constructor() {
        super({
            name: 'BankLevel',
            tilemap: 'bank_tilemap',
            tilesets: [
                { name: 'bank_tiles', key: 'bank_tiles' }
            ],
            startPosition: { x: 100, y: 100 },
            background: 'bank_background',
            music: 'bank_theme',
            ambientSounds: ['bank_ambient']
        });
    }

    create(): void {
        super.create();
        
        this.particleManager = new ParticleManager(this);

        // Create level layout
        this.createBankLayout();

        // Create guards with complex patrol paths
        this.createGuards();

        // Add security cameras
        this.createSecurityCameras();

        // Add laser grids
        this.createLaserGrids();

        // Add safes and vault
        this.createObjectives();

        // Add power-ups
        this.createPowerUps();

        // Start the UI
        this.scene.launch('UIScene');

        // Display level intro message
        this.scene.get('UIScene').events.emit('message', 'Break into the Grand Bank Vault');
    }

    private createBankLayout(): void {
        // Main building structure
        const walls = [
            // Outer walls
            { x: 0, y: 0, width: 2000, height: 20 },
            { x: 0, y: 1580, width: 2000, height: 20 },
            { x: 0, y: 0, width: 20, height: 1600 },
            { x: 1980, y: 0, width: 20, height: 1600 },

            // Lobby area
            { x: 200, y: 200, width: 400, height: 20 },
            { x: 200, y: 200, width: 20, height: 300 },
            { x: 580, y: 200, width: 20, height: 300 },

            // Office area
            { x: 800, y: 200, width: 600, height: 20 },
            { x: 800, y: 500, width: 600, height: 20 },
            { x: 800, y: 200, width: 20, height: 300 },

            // Vault corridor
            { x: 400, y: 600, width: 20, height: 400 },
            { x: 400, y: 1000, width: 600, height: 20 },
            { x: 1000, y: 600, width: 20, height: 400 }
        ];

        // Create walls with physics
        walls.forEach(wall => {
            const rect = this.add.rectangle(wall.x, wall.y, wall.width, wall.height, 0x666666);
            this.physics.add.existing(rect, true);
            this.wallsGroup.add(rect);
        });

        // Add decorative elements
        this.createDecorations();
    }

    private createDecorations(): void {
        // Add desks
        const desks = [
            { x: 300, y: 300 },
            { x: 300, y: 400 },
            { x: 500, y: 300 },
            { x: 500, y: 400 },
            { x: 900, y: 300 },
            { x: 1100, y: 300 }
        ];

        desks.forEach(desk => {
            const deskObj = this.add.rectangle(desk.x, desk.y, 60, 30, 0x8B4513);
            this.physics.add.existing(deskObj, true);
            this.decorGroup.add(deskObj);
        });

        // Add plants for cover
        const plants = [
            { x: 200, y: 150 },
            { x: 600, y: 150 },
            { x: 1000, y: 150 },
            { x: 200, y: 550 },
            { x: 600, y: 550 }
        ];

        plants.forEach(plant => {
            const plantObj = this.add.circle(plant.x, plant.y, 20, 0x228B22);
            this.physics.add.existing(plantObj, true);
            this.coverGroup.add(plantObj);
        });
    }

    private createGuards(): void {
        // Lobby patrol
        const lobbyGuard = new Guard(this, 400, 250, [
            new Phaser.Math.Vector2(400, 250),
            new Phaser.Math.Vector2(400, 450),
            new Phaser.Math.Vector2(200, 450),
            new Phaser.Math.Vector2(200, 250)
        ]);

        // Office patrol
        const officeGuard = new Guard(this, 900, 350, [
            new Phaser.Math.Vector2(900, 350),
            new Phaser.Math.Vector2(1200, 350),
            new Phaser.Math.Vector2(1200, 450),
            new Phaser.Math.Vector2(900, 450)
        ]);

        // Vault guard
        const vaultGuard = new Guard(this, 700, 800, [
            new Phaser.Math.Vector2(700, 800),
            new Phaser.Math.Vector2(700, 950),
            new Phaser.Math.Vector2(900, 950),
            new Phaser.Math.Vector2(900, 800)
        ]);

        this.guards.push(lobbyGuard, officeGuard, vaultGuard);
    }

    private createSecurityCameras(): void {
        const cameras = [
            { x: 300, y: 180, angle: 45 },
            { x: 700, y: 180, angle: 135 },
            { x: 500, y: 580, angle: 270 }
        ];

        cameras.forEach(cam => {
            this.createCamera(cam.x, cam.y, cam.angle);
        });
    }

    private createCamera(x: number, y: number, angle: number): void {
        // Camera base
        const base = this.add.rectangle(x, y, 20, 20, 0x333333);
        
        // Camera cone of vision
        const vision = this.add.triangle(x, y, 
            0, 0,
            -30, 100,
            30, 100,
            0xff0000, 0.2);
        
        vision.setOrigin(0.5, 0);
        vision.setRotation(Phaser.Math.DegToRad(angle));

        // Add to physics group
        this.physics.add.existing(vision, true);
        this.securityGroup.add(vision);

        // Add sweeping animation
        this.tweens.add({
            targets: vision,
            rotation: Phaser.Math.DegToRad(angle - 45),
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    private createLaserGrids(): void {
        const laserGrids = [
            { x: 600, y: 700, width: 200, height: 20 },
            { x: 800, y: 800, width: 20, height: 200 }
        ];

        laserGrids.forEach(grid => {
            this.createLaserGrid(grid.x, grid.y, grid.width, grid.height);
        });
    }

    private createLaserGrid(x: number, y: number, width: number, height: number): void {
        const container = this.add.container(x, y);

        // Create laser beams
        const spacing = 20;
        const count = Math.floor(width > height ? width / spacing : height / spacing);

        for (let i = 0; i < count; i++) {
            const beam = this.add.rectangle(
                width > height ? i * spacing : 0,
                width > height ? 0 : i * spacing,
                2, width > height ? height : width,
                0xff0000
            );
            container.add(beam);

            // Add pulsing effect
            this.tweens.add({
                targets: beam,
                alpha: 0.5,
                duration: 1000,
                yoyo: true,
                repeat: -1,
                delay: i * 100
            });
        }

        // Add to physics group
        const hitbox = this.add.rectangle(x, y, width, height);
        this.physics.add.existing(hitbox, true);
        this.hazardsGroup.add(hitbox);
    }

    private createObjectives(): void {
        // Main vault
        const vault = this.add.sprite(800, 900, 'safe');
        vault.setData('difficulty', 8);
        vault.setData('reward', 5000);
        this.objectivesGroup.add(vault);

        // Smaller safes
        const safes = [
            { x: 250, y: 350, difficulty: 3, reward: 1000 },
            { x: 950, y: 350, difficulty: 4, reward: 1500 },
            { x: 1150, y: 350, difficulty: 5, reward: 2000 }
        ];

        safes.forEach(safe => {
            const safeObj = this.add.sprite(safe.x, safe.y, 'safe');
            safeObj.setData('difficulty', safe.difficulty);
            safeObj.setData('reward', safe.reward);
            this.objectivesGroup.add(safeObj);
        });
    }

    private createPowerUps(): void {
        const powerUps = [
            { x: 200, y: 200, type: PowerUpType.STEALTH_FEATHERS },
            { x: 1000, y: 200, type: PowerUpType.LOCK_MASTERY },
            { x: 600, y: 800, type: PowerUpType.SPEED_QUACK }
        ];

        powerUps.forEach(powerUp => {
            const sprite = this.add.sprite(powerUp.x, powerUp.y, 'power-up');
            sprite.setData('type', powerUp.type);
            this.powerUpGroup.add(sprite);
            
            // Add sparkle effect
            this.particleManager.createSparkleEffect(
                powerUp.x,
                powerUp.y,
                this.getPowerUpColor(powerUp.type)
            );
        });
    }

    private getPowerUpColor(type: PowerUpType): number {
        switch (type) {
            case PowerUpType.SPEED_QUACK: return 0x00ff00;
            case PowerUpType.STEALTH_FEATHERS: return 0x0000ff;
            case PowerUpType.LOCK_MASTERY: return 0xffff00;
            default: return 0xffffff;
        }
    }

    update(time: number, delta: number): void {
        super.update(time, delta);

        // Update particle effects
        this.guards.forEach(guard => {
            if (guard instanceof Guard && guard.getState() !== GuardState.PATROL) {
                this.particleManager.createAlertEffect(guard.x, guard.y);
            }
        });
    }

    protected createLayers(): void {
        // Initialize physics groups
        this.wallsGroup = this.physics.add.staticGroup();
        this.decorGroup = this.physics.add.staticGroup();
        this.coverGroup = this.physics.add.staticGroup();
        this.securityGroup = this.physics.add.staticGroup();
        this.hazardsGroup = this.physics.add.staticGroup();
        this.objectivesGroup = this.physics.add.staticGroup();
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
    }

    protected setCollisionLayers(): void {
        // Set collision for tilemap layers
        this.layers.walls.setCollisionByProperty({ collides: true });

        // Add colliders between player and groups
        this.physics.add.collider(this.player, this.layers.walls);
        this.physics.add.collider(this.player, this.wallsGroup);
        this.physics.add.collider(this.player, this.decorGroup);
        
        // Add overlap checks for interactive elements
        this.physics.add.overlap(this.player, this.objectivesGroup, this.handleSafeInteraction, undefined, this);
        this.physics.add.overlap(this.player, this.securityGroup, this.handleSecurityDetection, undefined, this);
        this.physics.add.overlap(this.player, this.hazardsGroup, this.handleHazardContact, undefined, this);
        this.physics.add.overlap(this.player, this.powerUpGroup, this.handlePowerUpCollect, undefined, this);
    }

    protected levelComplete(): void {
        // Stop all guards
        this.guards.forEach(guard => guard.setGuardState(GuardState.PATROL));
        
        // Show victory message and effects
        this.scene.get('UIScene').events.emit('message', 'Heist Successful!');
        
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
            const guardState = guard.getState();
            if (guardState === GuardState.ALERT || guardState === GuardState.CHASE) {
                this.particleManager.createAlertEffect(guard.x, guard.y);
            }
        });
        
        // Update security cameras
        this.updateSecurityCameras();
        
        // Update laser grids
        this.updateLaserGrids(time);
    }

    private handleSafeInteraction(player: any, safe: any): void {
        const difficulty = safe.getData('difficulty');
        const reward = safe.getData('reward');
        
        // Check if player has the required skill level or power-up
        if (this.powerUpManager.hasPowerUp(PowerUpType.LOCK_MASTERY)) {
            this.score += reward;
            safe.destroy();
            this.particleManager.createSparkleEffect(safe.x, safe.y, 0xFFD700);
            this.sound.play('safe_crack');
        }
    }

    private handleSecurityDetection(_player: any, _detector: any): void {
        // Use hasPowerUp which properly checks the internal state
        if (!this.powerUpManager.hasPowerUp(PowerUpType.STEALTH_FEATHERS)) {
            this.scene.get('UIScene').events.emit('message', 'You\'ve been spotted!');
            // Alert nearby guards
            this.guards.forEach(guard => {
                const distance = Phaser.Math.Distance.Between(
                    _detector.x, _detector.y,
                    guard.x, guard.y
                );
                if (distance < 300) {
                    guard.setGuardState(GuardState.ALERT);
                }
            });
        }
    }

    private handleHazardContact(_player: any, _hazard: any): void {
        if (!this.player.isInvincible()) {
            this.scene.get('UIScene').events.emit('message', 'Caught in security system!');
            this.scene.restart();
        }
    }

    private handlePowerUpCollect(player: any, powerUp: any): void {
        const type = powerUp.getData('type');
        this.powerUpManager.addPowerUp(type);
        this.particleManager.createSparkleEffect(powerUp.x, powerUp.y, this.getPowerUpColor(type));
        powerUp.destroy();
    }

    private updateSecurityCameras(): void {
        // Update camera sweeping animations and detection
    }

    private updateLaserGrids(time: number): void {
        // Update laser grid animations and collision checks
    }

    destroy(): void {
        this.particleManager.destroy();
        this.guards.forEach(guard => {
            guard.destroy();
        });
    }
}
