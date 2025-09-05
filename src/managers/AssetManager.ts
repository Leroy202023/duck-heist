import { Scene } from 'phaser';

interface AssetConfig {
    key: string;
    type: 'image' | 'spritesheet' | 'audio' | 'json';
    path: string;
    options?: Phaser.Types.Loader.FileTypes.ImageFrameConfig;
}

export class AssetManager {
    private static readonly ASSETS: AssetConfig[] = [
        // Player
        {
            key: 'duck',
            type: 'spritesheet',
            path: 'assets/sprites/player/duck_placeholder.png',
            options: {
                frameWidth: 32,
                frameHeight: 32
            }
        },
        // Guards
        {
            key: 'guard',
            type: 'spritesheet',
            path: 'assets/sprites/guards/guard.png',
            options: {
                frameWidth: 32,
                frameHeight: 32
            }
        },
        // UI Elements
        {
            key: 'alert-icon',
            type: 'image',
            path: 'assets/ui/alert.png'
        },
        {
            key: 'power-up',
            type: 'image',
            path: 'assets/items/power-up.png'
        },
        {
            key: 'safe',
            type: 'image',
            path: 'assets/items/safe.png'
        },
        {
            key: 'treasure',
            type: 'image',
            path: 'assets/items/treasure.png'
        },
        // Particles
        {
            key: 'star',
            type: 'image',
            path: 'assets/particles/star.png'
        },
        {
            key: 'pixel',
            type: 'image',
            path: 'assets/particles/pixel.png'
        },
        // Audio
        {
            key: 'step',
            type: 'audio',
            path: 'assets/audio/step.mp3'
        },
        {
            key: 'alert',
            type: 'audio',
            path: 'assets/audio/alert.mp3'
        },
        {
            key: 'success',
            type: 'audio',
            path: 'assets/audio/success.mp3'
        },
        {
            key: 'fail',
            type: 'audio',
            path: 'assets/audio/fail.mp3'
        },
        {
            key: 'collect',
            type: 'audio',
            path: 'assets/audio/collect.mp3'
        }
    ];

    public static loadAssets(scene: Scene): void {
        // Create loading bar
        const progressBar = scene.add.graphics();
        const progressBox = scene.add.graphics();
        const width = scene.cameras.main.width;
        const height = scene.cameras.main.height;
        const loadingText = scene.add.text(width / 2, height / 2 - 50, 'Loading...', {
            fontSize: '20px',
            color: '#ffffff'
        }).setOrigin(0.5);

        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

        // Add loading events
        scene.load.on('progress', (value: number) => {
            progressBar.clear();
            progressBar.fillStyle(0xffffff, 1);
            progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
        });

        scene.load.on('complete', () => {
            progressBar.destroy();
            progressBox.destroy();
            loadingText.destroy();
        });

        // Load all assets
        this.ASSETS.forEach(asset => {
            switch (asset.type) {
                case 'image':
                    scene.load.image(asset.key, asset.path);
                    break;
                case 'spritesheet':
                    if (asset.options) {
                        scene.load.spritesheet(asset.key, asset.path, asset.options);
                    }
                    break;
                case 'audio':
                    scene.load.audio(asset.key, asset.path);
                    break;
                case 'json':
                    scene.load.json(asset.key, asset.path);
                    break;
            }
        });
    }

    public static createTemporaryAssets(scene: Scene): void {
        // Create a temporary pixel texture for particles
        const pixelTexture = scene.add.graphics();
        pixelTexture.fillStyle(0xffffff);
        pixelTexture.fillRect(0, 0, 2, 2);
        pixelTexture.generateTexture('pixel', 2, 2);
        pixelTexture.destroy();

        // Create a temporary star texture
        const starTexture = scene.add.graphics();
        starTexture.lineStyle(2, 0xffff00);
        for (let i = 0; i < 5; i++) {
            const angle = (i * 72 - 90) * Math.PI / 180;
            const x = Math.cos(angle) * 5;
            const y = Math.sin(angle) * 5;
            if (i === 0) {
                starTexture.moveTo(x, y);
            } else {
                starTexture.lineTo(x, y);
            }
        }
        starTexture.generateTexture('star', 10, 10);
        starTexture.destroy();
    }
}
