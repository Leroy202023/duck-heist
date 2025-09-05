export class SafeTexture {
    static generate(scene: Phaser.Scene): void {
        const graphics = scene.add.graphics();
        
        // Draw safe body
        graphics.lineStyle(2, 0x333333);
        graphics.fillStyle(0x666666);
        graphics.fillRect(0, 0, 40, 40);
        graphics.strokeRect(0, 0, 40, 40);
        
        // Draw safe dial
        graphics.lineStyle(1, 0x333333);
        graphics.fillStyle(0x999999);
        graphics.fillCircle(20, 20, 10);
        graphics.strokeCircle(20, 20, 10);
        
        // Add dial details
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const x1 = 20 + Math.cos(angle) * 8;
            const y1 = 20 + Math.sin(angle) * 8;
            const x2 = 20 + Math.cos(angle) * 10;
            const y2 = 20 + Math.sin(angle) * 10;
            graphics.lineBetween(x1, y1, x2, y2);
        }
        
        // Generate texture
        graphics.generateTexture('safe', 40, 40);
        graphics.destroy();
    }
}
