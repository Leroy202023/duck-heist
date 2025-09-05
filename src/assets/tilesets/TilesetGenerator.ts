import { Scene } from 'phaser';

export class TilesetGenerator extends Scene {
    constructor() {
        super({ key: 'TilesetGenerator' });
    }

    create() {
        // Create lawn tileset
        const lawnTileset = this.add.graphics();
        lawnTileset.fillStyle(0x4CAF50); // Green
        lawnTileset.fillRect(0, 0, 32, 32);
        lawnTileset.lineStyle(1, 0x388E3C); // Darker green
        lawnTileset.lineBetween(0, 0, 32, 0);
        lawnTileset.lineBetween(0, 16, 32, 16);
        lawnTileset.lineBetween(0, 32, 32, 32);
        lawnTileset.lineBetween(16, 0, 16, 32);
        lawnTileset.generateTexture('lawn', 32, 32);
        lawnTileset.destroy();

        // Create house tileset
        const houseTileset = this.add.graphics();
        // Wall tile
        houseTileset.fillStyle(0xBDBDBD); // Gray
        houseTileset.fillRect(0, 0, 32, 32);
        houseTileset.lineStyle(1, 0x757575); // Darker gray
        houseTileset.strokeRect(0, 0, 32, 32);
        houseTileset.generateTexture('house_wall', 32, 32);

        // Window tile
        houseTileset.clear();
        houseTileset.fillStyle(0x2196F3); // Blue
        houseTileset.fillRect(0, 0, 32, 32);
        houseTileset.lineStyle(2, 0xBDBDBD); // Gray
        houseTileset.strokeRect(4, 4, 24, 24);
        houseTileset.lineStyle(1, 0xBDBDBD);
        houseTileset.lineBetween(16, 4, 16, 28);
        houseTileset.lineBetween(4, 16, 28, 16);
        houseTileset.generateTexture('house_window', 32, 32);
        houseTileset.destroy();

        // Create decorations tileset
        const decorTileset = this.add.graphics();
        // Bush tile
        decorTileset.fillStyle(0x388E3C); // Dark green
        decorTileset.fillCircle(16, 16, 12);
        decorTileset.fillStyle(0x4CAF50); // Green
        decorTileset.fillCircle(16, 16, 8);
        decorTileset.generateTexture('decor_bush', 32, 32);

        // Flower tile
        decorTileset.clear();
        decorTileset.fillStyle(0xE91E63); // Pink
        decorTileset.fillCircle(16, 16, 8);
        decorTileset.fillStyle(0xFFEB3B); // Yellow
        decorTileset.fillCircle(16, 16, 4);
        decorTileset.generateTexture('decor_flower', 32, 32);

        // Remove generator scene when done
        this.scene.remove();
    }
}
