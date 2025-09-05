import { Scene, GameObjects } from 'phaser';

export class PlaceholderAssets extends Scene {
    constructor() {
        super({ key: 'PlaceholderAssets' });
    }

    create() {
        // Create a placeholder duck sprite
        const duck = this.add.graphics();
        duck.fillStyle(0xFFFF00); // Yellow color
        duck.fillRect(0, 0, 32, 32); // Duck body
        duck.fillStyle(0xFF9900); // Orange color
        duck.fillTriangle(24, 16, 32, 12, 32, 20); // Duck beak
        duck.generateTexture('duck', 32, 32);
        duck.destroy();

        // Create a placeholder tileset
        const tileset = this.add.graphics();
        // Ground tile
        tileset.fillStyle(0x404040); // Dark gray
        tileset.fillRect(0, 0, 32, 32);
        // Wall tile
        tileset.fillStyle(0x808080); // Light gray
        tileset.fillRect(32, 0, 32, 32);
        tileset.generateTexture('tiles', 64, 32);
        tileset.destroy();

        // Create a brown circle for the lock background
        const lockBg = this.add.graphics();
        lockBg.fillStyle(0x8B4513);
        lockBg.fillCircle(200, 200, 150);
        lockBg.generateTexture('lock_background', 400, 400);
        lockBg.destroy();

        // Create a metallic pin
        const pin = this.add.graphics();
        pin.fillStyle(0xC0C0C0);
        pin.fillRect(0, 0, 20, 40);
        pin.generateTexture('lock_pin', 20, 40);
        pin.destroy();

        // Create a lock pick tool
        const lockPick = this.add.graphics();
        lockPick.lineStyle(4, 0xC0C0C0);
        lockPick.moveTo(0, 0);
        lockPick.lineTo(30, 0);
        lockPick.lineTo(40, 10);
        lockPick.stroke();
        lockPick.generateTexture('lock_pick', 50, 20);
        lockPick.destroy();

        // Start the LoadingScene after generating textures
        this.scene.start('LoadingScene');
    }
}
