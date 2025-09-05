import { BaseLevelScene } from '../BaseLevelScene';
import { Guard, GuardState } from '../../entities/Guard';
import { PowerUpType } from '../../entities/PowerUp';
import { ParticleManager } from '../../managers/ParticleManager';

export class CasinoLevel extends BaseLevelScene {
    private particleManager!: ParticleManager;
    private wallsGroup!: Phaser.Physics.Arcade.StaticGroup;
    private decorGroup!: Phaser.Physics.Arcade.StaticGroup;
    private objectivesGroup!: Phaser.Physics.Arcade.StaticGroup;
    private securityGroup!: Phaser.Physics.Arcade.StaticGroup;
    private crowdGroup!: Phaser.Physics.Arcade.Group;
    private powerUpGroup!: Phaser.Physics.Arcade.Group;
    private guards: Guard[] = [];

    constructor() {
        super({
            name: 'CasinoLevel',
            tilemap: 'casino_tilemap',
            tilesets: [
                { name: 'casino_tiles', key: 'casino_tiles' }
            ],
            startPosition: { x: 100, y: 100 },
            background: 'casino_background',
            music: 'casino_theme',
            ambientSounds: ['casino_ambient', 'crowd_chatter', 'slot_machines']
        });
    }

    protected createLayers(): void {
        // Initialize physics groups
        this.wallsGroup = this.physics.add.staticGroup();
        this.decorGroup = this.physics.add.staticGroup();
        this.objectivesGroup = this.physics.add.staticGroup();
        this.securityGroup = this.physics.add.staticGroup();
        this.crowdGroup = this.physics.add.group();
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

        // Create casino layout
        this.createCasinoLayout();
    }

    private createCasinoLayout(): void {
        // Main gaming floor
        this.createGamingFloor();

        // VIP areas
        this.createVIPAreas();

        // Security room
        this.createSecurityRoom();

        // Vault area
        this.createVaultArea();
    }

    private createGamingFloor(): void {
        // Add slot machines
        const slotMachines = [
            { x: 200, y: 200 },
            { x: 300, y: 200 },
            { x: 400, y: 200 },
            { x: 500, y: 200 }
        ];

        slotMachines.forEach(pos => {
            const machine = this.add.rectangle(pos.x, pos.y, 40, 30, 0x666666);
            this.physics.add.existing(machine, true);
            this.decorGroup.add(machine);

            // Add ambient effects
            this.particleManager.createSparkleEffect(pos.x, pos.y + 15, 0xFFFF00);
        });

        // Add gaming tables
        const tables = [
            { x: 300, y: 400, type: 'poker' },
            { x: 500, y: 400, type: 'blackjack' },
            { x: 300, y: 600, type: 'roulette' },
            { x: 500, y: 600, type: 'craps' }
        ];

        tables.forEach(table => {
            const gameTable = this.add.rectangle(table.x, table.y, 80, 60, 0x009900);
            this.physics.add.existing(gameTable, true);
            this.decorGroup.add(gameTable);

            // Add NPCs around tables
            this.createCrowdAroundTable(table.x, table.y);
        });
    }

    private createCrowdAroundTable(x: number, y: number): void {
        const positions = [
            { x: x - 50, y: y - 30 },
            { x: x + 50, y: y - 30 },
            { x: x - 50, y: y + 30 },
            { x: x + 50, y: y + 30 }
        ];

        positions.forEach(pos => {
            const npc = this.add.circle(pos.x, pos.y, 15, 0x0000FF);
            this.physics.add.existing(npc);
            this.crowdGroup.add(npc);

            // Add random movement
            this.tweens.add({
                targets: npc,
                x: pos.x + Phaser.Math.Between(-20, 20),
                y: pos.y + Phaser.Math.Between(-20, 20),
                duration: 2000,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.InOut'
            });
        });
    }

    private createVIPAreas(): void {
        const vipRooms = [
            { x: 800, y: 200, width: 200, height: 150 },
            { x: 800, y: 400, width: 200, height: 150 }
        ];

        vipRooms.forEach(room => {
            // Create room walls
            const walls = [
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

            // Add high-value objectives
            const safe = this.add.sprite(room.x + room.width - 50, room.y + room.height - 50, 'safe');
            safe.setData('value', 10000);
            this.objectivesGroup.add(safe);

            // Add guard
            const guard = new Guard(this, room.x + room.width / 2, room.y + room.height / 2, [
                new Phaser.Math.Vector2(room.x + 30, room.y + 30),
                new Phaser.Math.Vector2(room.x + room.width - 30, room.y + 30),
                new Phaser.Math.Vector2(room.x + room.width - 30, room.y + room.height - 30),
                new Phaser.Math.Vector2(room.x + 30, room.y + room.height - 30)
            ]);
            this.guards.push(guard);
        });
    }

    private createSecurityRoom(): void {
        const room = { x: 1000, y: 600, width: 300, height: 200 };

        // Create room walls
        const walls = [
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

        // Add security monitors
        const monitors = [
            { x: room.x + 50, y: room.y + 30 },
            { x: room.x + 150, y: room.y + 30 },
            { x: room.x + 250, y: room.y + 30 }
        ];

        monitors.forEach(pos => {
            const monitor = this.add.rectangle(pos.x, pos.y, 40, 30, 0x000000);
            this.physics.add.existing(monitor, true);
            this.securityGroup.add(monitor);

            // Add screen flicker effect
            this.tweens.add({
                targets: monitor,
                fillColor: 0x333333,
                duration: 1000,
                yoyo: true,
                repeat: -1
            });
        });

        // Add security guard
        const guard = new Guard(this, room.x + room.width / 2, room.y + room.height / 2, [
            new Phaser.Math.Vector2(room.x + 50, room.y + 50),
            new Phaser.Math.Vector2(room.x + room.width - 50, room.y + 50),
            new Phaser.Math.Vector2(room.x + room.width - 50, room.y + room.height - 50),
            new Phaser.Math.Vector2(room.x + 50, room.y + room.height - 50)
        ]);
        this.guards.push(guard);
    }

    private createVaultArea(): void {
        const vault = {
            x: 1200,
            y: 200,
            width: 400,
            height: 300
        };

        // Create vault walls
        const walls = [
            { x: vault.x, y: vault.y, width: vault.width, height: 20 },
            { x: vault.x, y: vault.y + vault.height, width: vault.width, height: 20 },
            { x: vault.x, y: vault.y, width: 20, height: vault.height },
            { x: vault.x + vault.width, y: vault.y, width: 20, height: vault.height }
        ];

        walls.forEach(wall => {
            const rect = this.add.rectangle(wall.x, wall.y, wall.width, wall.height, 0x999999);
            this.physics.add.existing(rect, true);
            this.wallsGroup.add(rect);
        });

        // Add main vault door
        const vaultDoor = this.add.sprite(vault.x + vault.width / 2, vault.y + vault.height / 2, 'vault-door');
        vaultDoor.setData('value', 50000);
        this.objectivesGroup.add(vaultDoor);

        // Add laser grid security
        this.createLaserGrid(vault.x + 100, vault.y + 100, vault.width - 200, vault.height - 200);

        // Add multiple guards
        const guardPositions = [
            { x: vault.x + 100, y: vault.y + 100 },
            { x: vault.x + vault.width - 100, y: vault.y + 100 },
            { x: vault.x + vault.width - 100, y: vault.y + vault.height - 100 },
            { x: vault.x + 100, y: vault.y + vault.height - 100 }
        ];

        guardPositions.forEach(pos => {
            const guard = new Guard(this, pos.x, pos.y, [
                new Phaser.Math.Vector2(pos.x, pos.y),
                new Phaser.Math.Vector2(pos.x + 100, pos.y),
                new Phaser.Math.Vector2(pos.x + 100, pos.y + 100),
                new Phaser.Math.Vector2(pos.x, pos.y + 100)
            ]);
            this.guards.push(guard);
        });
    }

    private createLaserGrid(x: number, y: number, width: number, height: number): void {
        const container = this.add.container(x, y);

        // Create horizontal laser beams
        const hSpacing = 40;
        const vSpacing = 40;
        const hCount = Math.floor(width / hSpacing);
        const vCount = Math.floor(height / vSpacing);

        // Horizontal beams
        for (let i = 0; i < hCount; i++) {
            const beam = this.add.rectangle(i * hSpacing, 0, 2, height, 0xff0000);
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

        // Vertical beams
        for (let i = 0; i < vCount; i++) {
            const beam = this.add.rectangle(0, i * vSpacing, width, 2, 0xff0000);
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
        const hitbox = this.add.rectangle(x + width / 2, y + height / 2, width, height);
        this.physics.add.existing(hitbox, true);
        this.securityGroup.add(hitbox);
    }

    protected setCollisionLayers(): void {
        this.layers.walls.setCollisionByProperty({ collides: true });

        this.physics.add.collider(this.player, this.layers.walls);
        this.physics.add.collider(this.player, this.wallsGroup);
        this.physics.add.collider(this.player, this.decorGroup);
        this.physics.add.collider(this.player, this.crowdGroup);
        
        this.physics.add.overlap(this.player, this.objectivesGroup, this.handleObjectiveInteraction, undefined, this);
        this.physics.add.overlap(this.player, this.securityGroup, this.handleSecurityDetection, undefined, this);
        this.physics.add.overlap(this.player, this.powerUpGroup, this.handlePowerUpCollect, undefined, this);
    }

    private handleObjectiveInteraction(player: any, objective: any): void {
        if (this.powerUpManager.hasPowerUp(PowerUpType.LOCK_MASTERY)) {
            const value = objective.getData('value');
            this.score += value;
            this.particleManager.createSparkleEffect(objective.x, objective.y, 0xFFD700);
            this.sound.play('collect');
            objective.destroy();

            if (this.objectivesGroup.getLength() === 0) {
                this.levelComplete();
            }
        }
    }

    private handleSecurityDetection(player: any, detector: any): void {
        if (!this.powerUpManager.hasPowerUp(PowerUpType.STEALTH)) {
            this.scene.get('UIScene').events.emit('message', 'Security Alert!');
            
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

    private handlePowerUpCollect(player: any, powerUp: any): void {
        const type = powerUp.getData('type') as PowerUpType;
        this.powerUpManager.addPowerUp(type);
        this.particleManager.createSparkleEffect(powerUp.x, powerUp.y, 0xFFD700);
        powerUp.destroy();
    }

    protected levelComplete(): void {
        this.guards.forEach(guard => {
            guard['currentState'] = GuardState.PATROL;
        });
        
        this.scene.get('UIScene').events.emit('message', 'Casino Heist Complete!');
        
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
        
        this.sound.play('victory_jingle');
        
        this.time.delayedCall(2000, () => {
            this.scene.start('VictoryScene', { score: this.score });
        });
    }

    protected updateLevel(time: number, delta: number): void {
        this.guards.forEach(guard => {
            guard.update(time, delta);
            if (guard['currentState'] === GuardState.ALERT || guard['currentState'] === GuardState.CHASE) {
                this.particleManager.createAlertEffect(guard.x, guard.y);
            }
        });
        
        // Update crowd movement
        this.crowdGroup.children.each((npc: Phaser.GameObjects.GameObject) => {
            const speed = 30;
            const movement = new Phaser.Math.Vector2(
                Phaser.Math.Between(-1, 1),
                Phaser.Math.Between(-1, 1)
            ).normalize();
            
            const body = (npc.body as Phaser.Physics.Arcade.Body);
            if (body) {
                body.setVelocity(
                    movement.x * speed,
                    movement.y * speed
                );
            }
            return true;
        });
    }

    destroy(): void {
        this.particleManager.destroy();
        this.guards.forEach(guard => {
            guard.destroy();
        });
    }
}
