import { Scene } from 'phaser';
import { Environment, EnvironmentConfig } from './Environment';
import { Player } from '../entities/Player';
import { PlayerState } from '../types/PlayerState';

interface WaterZone {
    rect: Phaser.Geom.Rectangle;
    depth: number;
}

export class PondEnvironment extends Environment {
    private waterZones: WaterZone[] = [];
    private waterLayer!: Phaser.Tilemaps.TilemapLayer;
    private underwaterLayer!: Phaser.Tilemaps.TilemapLayer;
    private rippleParticles!: Phaser.GameObjects.Particles.ParticleEmitter;
    private ambientParticles!: Phaser.GameObjects.Particles.ParticleEmitter;

    constructor(scene: Scene) {
        const config: EnvironmentConfig = {
            tilemap: 'pond_map',
            tilesets: [
                { name: 'pond_tiles', key: 'pond_tileset' },
                { name: 'water_tiles', key: 'water_tileset' }
            ],
            collisionLayers: ['ground', 'obstacles', 'water'],
            backgroundMusic: 'pond_ambience',
            ambientSounds: ['water_splash', 'duck_quack', 'frog_croak'],
            environmentEffects: [
                { type: 'water_ripple', config: {} },
                { type: 'floating_leaves', config: {} }
            ]
        };
        super(scene, config);
    }

    protected createLayers(): void {
        // Helper function to create and validate layer
        const createLayer = (name: string) => {
            const layer = this.map.createLayer(name, this.config.tilesets.map(t => t.name), 0, 0);
            if (!layer) throw new Error(`Failed to create layer: ${name}`);
            return layer;
        };

        // Create ground layer
        const groundLayer = createLayer('ground');
        this.layers.set('ground', groundLayer);

        // Create water layer
        this.waterLayer = createLayer('water');
        this.layers.set('water', this.waterLayer);

        // Create underwater layer
        this.underwaterLayer = createLayer('underwater');
        this.layers.set('underwater', this.underwaterLayer);

        // Create decoration layers
        this.layers.set('decoration', createLayer('decoration'));
        this.layers.set('overlay', createLayer('overlay'));

        // Set up water zones from object layer
        const waterObjects = this.map.getObjectLayer('water_zones')?.objects || [];
        this.waterZones = waterObjects.map(obj => ({
            rect: new Phaser.Geom.Rectangle(obj.x, obj.y, obj.width, obj.height),
            depth: obj.properties?.find((p: any) => p.name === 'depth')?.value || 1
        }));
    }

    protected createEffect(type: string, config: any): void {
        switch (type) {
            case 'water_ripple':
                this.createWaterRipples();
                break;
            case 'floating_leaves':
                this.createFloatingLeaves();
                break;
        }
    }

    private createWaterRipples(): void {
        if (!this.scene.textures.exists('ripple')) {
            const graphics = this.scene.add.graphics();
            graphics.lineStyle(2, 0xffffff, 0.4);
            graphics.strokeCircle(8, 8, 6);
            graphics.generateTexture('ripple', 16, 16);
            graphics.destroy();
        }

        this.rippleParticles = this.scene.add.particles(0, 0, 'ripple', {
            lifespan: 1000,
            scale: { start: 0.5, end: 2 },
            alpha: { start: 0.4, end: 0 },
            quantity: 1,
            frequency: 500
        });
    }

    private createFloatingLeaves(): void {
        if (!this.scene.textures.exists('leaf')) {
            const graphics = this.scene.add.graphics();
            graphics.fillStyle(0x00ff00, 0.6);
            graphics.fillEllipse(8, 8, 10, 6);
            graphics.generateTexture('leaf', 16, 16);
            graphics.destroy();
        }

        this.ambientParticles = this.scene.add.particles(0, 0, 'leaf', {
            lifespan: 5000,
            scale: { start: 0.5, end: 0.5 },
            alpha: { start: 0.6, end: 0.6 },
            quantity: 1,
            frequency: 2000,
            speedX: { min: -20, max: 20 },
            speedY: { min: -20, max: 20 }
        });
    }

    protected updateEffects(time: number, delta: number): void {
        // Update water ripples
        this.waterZones.forEach(zone => {
            if (Phaser.Math.Between(0, 100) < 2) {
                const x = Phaser.Math.Between(zone.rect.x, zone.rect.x + zone.rect.width);
                const y = Phaser.Math.Between(zone.rect.y, zone.rect.y + zone.rect.height);
                this.rippleParticles.emitParticleAt(x, y);
            }
        });

        // Update floating leaves
        this.waterZones.forEach(zone => {
            if (Phaser.Math.Between(0, 1000) < 5) {
                const x = Phaser.Math.Between(zone.rect.x, zone.rect.x + zone.rect.width);
                const y = Phaser.Math.Between(zone.rect.y, zone.rect.y + zone.rect.height);
                this.ambientParticles.emitParticleAt(x, y);
            }
        });
    }

    public modifyPlayerPhysics(player: Player): void {
        const body = player.body as Phaser.Physics.Arcade.Body;
        const inWater = this.isInWater(player.x, player.y);

        if (inWater) {
            // Modify physics for water movement
            body.setDrag(200, 200);
            body.setMaxVelocity(100, 100);
            player.setDepth(1); // Ensure player appears above water
        } else {
            // Reset to normal physics
            body.setDrag(0, 0);
            body.setMaxVelocity(200, 200);
            player.setDepth(2);
        }
    }

    public handleEnvironmentInteractions(player: Player): void {
        const inWater = this.isInWater(player.x, player.y);
        const currentState = player.getPlayerState();
        
        // Handle water entry/exit
        if (inWater && currentState === PlayerState.NORMAL) {
            player.startSwimming();
            this.scene.sound.play('water_splash', { volume: 0.3 });
        } else if (!inWater && (currentState === PlayerState.SWIMMING || currentState === PlayerState.DIVING)) {
            player.stopSwimming();
            this.scene.sound.play('water_splash', { volume: 0.2 });
        }

        if (inWater) {
            const depth = this.getWaterDepth(player.x, player.y);
            this.handleWaterEffects(player, depth);

            // Force surface if water is too shallow
            if (depth < 0.5 && currentState === PlayerState.DIVING) {
                player.surfaceFromDive();
            }
        }
    }

    private isInWater(x: number, y: number): boolean {
        return this.waterZones.some(zone => zone.rect.contains(x, y));
    }

    private getWaterDepth(x: number, y: number): number {
        const zone = this.waterZones.find(zone => zone.rect.contains(x, y));
        return zone ? zone.depth : 0;
    }

    private handleWaterEffects(player: Player, depth: number): void {
        // Create ripple effect when moving in water
        const body = player.body as Phaser.Physics.Arcade.Body;
        if (body && body.velocity.length() > 50) {
            this.rippleParticles.emitParticleAt(player.x, player.y);
            
            // Play splash sound with varying volume based on speed
            const volume = Phaser.Math.Clamp(body.velocity.length() / 400, 0.1, 0.5);
            this.scene.sound.play('water_splash', { volume });
        }

        // Apply visual effects based on water depth
        const alpha = Phaser.Math.Clamp(1 - depth * 0.3, 0.7, 1);
        player.setAlpha(alpha);
    }
}
