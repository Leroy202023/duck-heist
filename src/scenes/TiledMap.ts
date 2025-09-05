import { Scene } from 'phaser';

export class TiledMap extends Scene {
    private map?: Phaser.Tilemaps.Tilemap;
    private tileset?: Phaser.Tilemaps.Tileset;
    private floorLayer?: Phaser.Tilemaps.TilemapLayer;
    private wallsLayer?: Phaser.Tilemaps.TilemapLayer;
    private objectsLayer?: Phaser.Tilemaps.TilemapLayer;

    constructor() {
        super({ key: 'TiledMap' });
    }

    preload() {
        // Load tilemap assets
        this.load.image('tiles', 'assets/maps/tileset.png');
        this.load.tilemapTiledJSON('map', 'assets/maps/map.json');
    }

    create() {
        // Create the tilemap
        this.map = this.make.tilemap({ key: 'map' });
        this.tileset = this.map.addTilesetImage('tileset', 'tiles') ?? undefined;

        if (this.tileset && this.map) {
            // Create layers
            this.floorLayer = this.map.createLayer('Floor', this.tileset, 0, 0) ?? undefined;
            this.wallsLayer = this.map.createLayer('Walls', this.tileset, 0, 0) ?? undefined;
            this.objectsLayer = this.map.createLayer('Objects', this.tileset, 0, 0) ?? undefined;

            // Set collisions
            if (this.wallsLayer) {
                this.wallsLayer.setCollisionByProperty({ collides: true });
            }

            // Set camera bounds
            if (this.map) {
                this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
            }
        }
    }

    getWallsLayer() {
        return this.wallsLayer;
    }

    getObjectsLayer() {
        return this.objectsLayer;
    }
}
