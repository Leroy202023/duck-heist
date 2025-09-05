import { Scene } from 'phaser';
import { Player } from '../entities/Player';
import { LevelConfig } from '../types/GameTypes';

export interface EnvironmentConfig {
    tilemap: string;
    tilesets: {
        name: string;
        key: string;
    }[];
    collisionLayers: string[];
    backgroundMusic?: string;
    ambientSounds?: string[];
    environmentEffects?: {
        type: string;
        config: any;
    }[];
}

export abstract class Environment {
    protected scene: Scene;
    protected map!: Phaser.Tilemaps.Tilemap;
    protected layers: Map<string, Phaser.Tilemaps.TilemapLayer> = new Map();
    protected config: EnvironmentConfig;
    protected ambientSoundInstances: Phaser.Sound.WebAudioSound[] = [];
    protected effectsContainer: Phaser.GameObjects.Container;
    protected backgroundMusic?: Phaser.Sound.WebAudioSound;

    constructor(scene: Scene, config: EnvironmentConfig) {
        this.scene = scene;
        this.config = config;
        this.effectsContainer = scene.add.container(0, 0);
    }

    public create(): void {
        this.createTilemap();
        this.setupCollisions();
        this.setupAudio();
        this.createEnvironmentEffects();
    }

    protected createTilemap(): void {
        // Create tilemap
        this.map = this.scene.make.tilemap({ key: this.config.tilemap });
        
        // Add tilesets
        this.config.tilesets.forEach(tileset => {
            this.map.addTilesetImage(tileset.name, tileset.key);
        });

        // Create layers - this will be implemented by child classes
        this.createLayers();

        // Set up collision layers
        this.config.collisionLayers.forEach(layerName => {
            const layer = this.layers.get(layerName);
            if (layer) {
                layer.setCollisionByProperty({ collides: true });
            }
        });
    }

    protected abstract createLayers(): void;

    protected setupCollisions(): void {
        this.config.collisionLayers.forEach(layerName => {
            const layer = this.layers.get(layerName);
            if (layer) {
                this.scene.physics.add.collider(this.scene.children.list, layer);
            }
        });
    }

    protected setupAudio(): void {
        // Set up background music if specified
        if (this.config.backgroundMusic) {
            try {
                const music = this.scene.sound.add(this.config.backgroundMusic, {
                    loop: true,
                    volume: 0.5
                });
                if (music instanceof Phaser.Sound.WebAudioSound) {
                    this.backgroundMusic = music;
                    music.play();
                }
            } catch (e) {
                console.warn('Failed to add background music:', e);
            }
        }

        // Set up ambient sounds if specified
        this.config.ambientSounds?.forEach(soundKey => {
            try {
                const sound = this.scene.sound.add(soundKey, {
                    loop: true,
                    volume: 0.3
                });
                if (sound instanceof Phaser.Sound.WebAudioSound) {
                    this.ambientSoundInstances.push(sound);
                    sound.play();
                }
            } catch (e) {
                console.warn('Failed to add ambient sound:', soundKey, e);
            }
        });
    }

    protected createEnvironmentEffects(): void {
        this.config.environmentEffects?.forEach(effect => {
            this.createEffect(effect.type, effect.config);
        });
    }

    protected abstract createEffect(type: string, config: any): void;

    public update(time: number, delta: number): void {
        // Update environment effects
        this.updateEffects(time, delta);
    }

    protected abstract updateEffects(time: number, delta: number): void;

    public cleanup(): void {
        // Stop all audio
        this.backgroundMusic?.stop();
        this.ambientSoundInstances.forEach(sound => sound.stop());

        // Clear effects
        this.effectsContainer.destroy();
    }

    public getCollisionLayers(): Phaser.Tilemaps.TilemapLayer[] {
        return Array.from(this.layers.values()).filter(layer => 
            this.config.collisionLayers.includes(layer.name)
        );
    }

    public getTilemap(): Phaser.Tilemaps.Tilemap {
        return this.map;
    }

    public getLayer(name: string): Phaser.Tilemaps.TilemapLayer | undefined {
        return this.layers.get(name);
    }

    public abstract modifyPlayerPhysics(player: Player): void;
    public abstract handleEnvironmentInteractions(player: Player): void;
}
