import { Scene } from 'phaser';

export class LevelLoader {
    private scene: Scene;

    constructor(scene: Scene) {
        this.scene = scene;
    }

    public preloadLevel(levelKey: string): void {
        // Load tilemap JSON
        this.scene.load.json(levelKey, `assets/tilemaps/${levelKey}.json`);

        // Load tileset images
        this.scene.load.image('lawn', 'assets/tilesets/lawn.png');
        this.scene.load.image('house_wall', 'assets/tilesets/house_wall.png');
        this.scene.load.image('house_window', 'assets/tilesets/house_window.png');
        this.scene.load.image('decor_bush', 'assets/tilesets/decor_bush.png');
        this.scene.load.image('decor_flower', 'assets/tilesets/decor_flower.png');
    }

    public createLevel(levelKey: string): Phaser.Tilemaps.Tilemap {
        // Create the tilemap
        const map = this.scene.make.tilemap({ key: levelKey });

        // Add tilesets
        const lawnTileset = map.addTilesetImage('lawn_tileset', 'lawn');
        const houseWallTileset = map.addTilesetImage('house_wall_tileset', 'house_wall');
        const houseWindowTileset = map.addTilesetImage('house_window_tileset', 'house_window');
        const decorBushTileset = map.addTilesetImage('decor_bush_tileset', 'decor_bush');
        const decorFlowerTileset = map.addTilesetImage('decor_flower_tileset', 'decor_flower');

        if (!lawnTileset || !houseWallTileset || !houseWindowTileset || !decorBushTileset || !decorFlowerTileset) {
            throw new Error('Failed to load tilesets');
        }

        // Create layers
        const groundLayer = map.createLayer('Ground', [lawnTileset]);
        const obstaclesLayer = map.createLayer('Obstacles', [houseWallTileset, houseWindowTileset, decorBushTileset]);
        const decorationsLayer = map.createLayer('Decorations', [decorFlowerTileset]);

        if (!groundLayer || !obstaclesLayer || !decorationsLayer) {
            throw new Error('Failed to create layers');
        }

        // Set collision on obstacles layer
        obstaclesLayer.setCollisionByProperty({ collidable: true });

        return map;
    }
}
