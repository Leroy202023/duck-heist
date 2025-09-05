export class TilesetGenerator {
    private static readonly TILE_SIZE = 32;
    private static readonly COLORS = {
        LAWN: '#90EE90',
        HOUSE_WALL: '#8B4513',
        HOUSE_WINDOW: '#87CEEB',
        BUSH: '#228B22',
        FLOWER: '#FFD700'
    };

    static generateTileTexture(scene: Phaser.Scene, key: string, color: string): void {
        const graphics = scene.add.graphics();
        
        // Fill background
        graphics.fillStyle(Phaser.Display.Color.HexStringToColor(color).color);
        graphics.fillRect(0, 0, this.TILE_SIZE, this.TILE_SIZE);
        
        // Add some basic detail based on tile type
        graphics.lineStyle(1, 0x000000, 0.3);
        
        switch (key) {
            case 'lawn':
                // Add some grass details
                for (let i = 0; i < 5; i++) {
                    const x = Phaser.Math.Between(2, this.TILE_SIZE - 2);
                    const y = Phaser.Math.Between(2, this.TILE_SIZE - 2);
                    graphics.lineBetween(x, y, x, y - 3);
                }
                break;
                
            case 'house_wall':
                // Add brick pattern
                for (let y = 0; y < this.TILE_SIZE; y += 8) {
                    graphics.lineBetween(0, y, this.TILE_SIZE, y);
                    for (let x = y % 16 === 0 ? 0 : 8; x < this.TILE_SIZE; x += 16) {
                        graphics.lineBetween(x, y, x, y + 8);
                    }
                }
                break;
                
            case 'house_window':
                // Add window frame
                graphics.lineStyle(2, 0x000000, 0.5);
                graphics.strokeRect(4, 4, this.TILE_SIZE - 8, this.TILE_SIZE - 8);
                graphics.lineBetween(16, 4, 16, 28);
                graphics.lineBetween(4, 16, 28, 16);
                break;
                
            case 'decor_bush':
                // Add bush texture
                for (let i = 0; i < 8; i++) {
                    const x = Phaser.Math.Between(0, this.TILE_SIZE);
                    const y = Phaser.Math.Between(0, this.TILE_SIZE);
                    graphics.fillCircle(x, y, 4);
                }
                break;
                
            case 'decor_flower':
                // Add flower petals
                const centerX = this.TILE_SIZE / 2;
                const centerY = this.TILE_SIZE / 2;
                graphics.fillStyle(0xFFFF00);
                for (let i = 0; i < 6; i++) {
                    const angle = (i / 6) * Math.PI * 2;
                    const x = centerX + Math.cos(angle) * 6;
                    const y = centerY + Math.sin(angle) * 6;
                    graphics.fillCircle(x, y, 4);
                }
                graphics.fillStyle(0xFF8C00);
                graphics.fillCircle(centerX, centerY, 3);
                break;
        }
        
        // Generate texture from graphics
        graphics.generateTexture(key, this.TILE_SIZE, this.TILE_SIZE);
        graphics.destroy();
    }

    static generateTilesetTextures(scene: Phaser.Scene): void {
        this.generateTileTexture(scene, 'lawn', this.COLORS.LAWN);
        this.generateTileTexture(scene, 'house_wall', this.COLORS.HOUSE_WALL);
        this.generateTileTexture(scene, 'house_window', this.COLORS.HOUSE_WINDOW);
        this.generateTileTexture(scene, 'decor_bush', this.COLORS.BUSH);
        this.generateTileTexture(scene, 'decor_flower', this.COLORS.FLOWER);
    }
}
