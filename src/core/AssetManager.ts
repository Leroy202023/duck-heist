import { GameScene } from '../scenes/GameScene';
import { gameAssets } from './assets';

export class AssetManager {
    private scene: GameScene;
    private loadedAssets: Set<string> = new Set();

    constructor(scene: GameScene) {
        this.scene = scene;
    }

    public preloadAllAssets(): void {
        // Load all image assets
        Object.entries(gameAssets.images).forEach(([key, path]) => {
            if (!this.loadedAssets.has(key)) {
                this.scene.load.image(key, path);
                this.loadedAssets.add(key);
            }
        });

        // Load all spritesheet assets
        Object.entries(gameAssets.spritesheets).forEach(([key, data]) => {
            if (!this.loadedAssets.has(key)) {
                this.scene.load.spritesheet(key, data.path, {
                    frameWidth: data.frameWidth,
                    frameHeight: data.frameHeight
                });
                this.loadedAssets.add(key);
            }
        });

        // Load all audio assets
        Object.entries(gameAssets.audio).forEach(([key, path]) => {
            if (!this.loadedAssets.has(key)) {
                this.scene.load.audio(key, path);
                this.loadedAssets.add(key);
            }
        });
    }

    public preloadLevelAssets(level: string): void {
        const levelAssets = this.getLevelAssets(level);
        
        // Load only the assets needed for this level
        levelAssets.images.forEach(key => {
            if (!this.loadedAssets.has(key)) {
                const path = gameAssets.images[key];
                if (path) {
                    this.scene.load.image(key, path);
                    this.loadedAssets.add(key);
                }
            }
        });

        levelAssets.spritesheets.forEach(key => {
            if (!this.loadedAssets.has(key)) {
                const data = gameAssets.spritesheets[key];
                if (data) {
                    this.scene.load.spritesheet(key, data.path, {
                        frameWidth: data.frameWidth,
                        frameHeight: data.frameHeight
                    });
                    this.loadedAssets.add(key);
                }
            }
        });

        levelAssets.audio.forEach(key => {
            if (!this.loadedAssets.has(key)) {
                const path = gameAssets.audio[key];
                if (path) {
                    this.scene.load.audio(key, path);
                    this.loadedAssets.add(key);
                }
            }
        });
    }

    private getLevelAssets(level: string): { 
        images: string[], 
        spritesheets: string[], 
        audio: string[] 
    } {
        // Define which assets are needed for each level
        const levelAssetMap: { [key: string]: {
            images: string[],
            spritesheets: string[],
            audio: string[]
        }} = {
            'PondLevel': {
                images: ['lilypad', 'reed', 'ripple'],
                spritesheets: ['duck'],
                audio: ['quack', 'splash']
            },
            'ParkLevel': {
                images: ['tree', 'bench', 'grass', 'special_item'],
                spritesheets: ['duck', 'npc'],
                audio: ['quack', 'footsteps']
            },
            'FarmLevel': {
                images: ['barn', 'fence', 'hay', 'special_item'],
                spritesheets: ['duck', 'farmer', 'animals'],
                audio: ['quack', 'farm_ambient']
            }
        };

        return levelAssetMap[level] || {
            images: [],
            spritesheets: [],
            audio: []
        };
    }

    public isAssetLoaded(key: string): boolean {
        return this.loadedAssets.has(key);
    }

    public clearLoadedAssets(): void {
        this.loadedAssets.clear();
    }
}
