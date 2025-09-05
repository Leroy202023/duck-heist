export class PlaceholderSprites {
    static generatePlayerSprite(scene: Phaser.Scene): void {
        const graphics = scene.add.graphics();
        
        // Body (yellow duck shape)
        graphics.fillStyle(0xFFEB3B);
        graphics.fillCircle(16, 16, 12);
        
        // Head
        graphics.fillCircle(24, 12, 8);
        
        // Eye
        graphics.fillStyle(0x000000);
        graphics.fillCircle(26, 10, 2);
        
        // Beak
        graphics.fillStyle(0xFF9800);
        graphics.fillTriangle(28, 12, 34, 12, 31, 16);

        // Generate texture
        graphics.generateTexture('player', 32, 32);
        graphics.destroy();
    }

    static generateGuardSprite(scene: Phaser.Scene): void {
        const graphics = scene.add.graphics();
        
        // Body
        graphics.fillStyle(0x2196F3);
        graphics.fillRect(8, 12, 16, 20);
        
        // Head
        graphics.fillStyle(0xFFB74D);
        graphics.fillCircle(16, 8, 8);
        
        // Hat
        graphics.fillStyle(0x1976D2);
        graphics.fillRect(8, 2, 16, 4);

        // Generate texture
        graphics.generateTexture('guard', 32, 32);
        graphics.destroy();
    }

    static generateSafeSprite(scene: Phaser.Scene): void {
        const graphics = scene.add.graphics();
        
        // Safe body
        graphics.fillStyle(0x607D8B);
        graphics.fillRect(4, 4, 24, 24);
        
        // Safe door outline
        graphics.lineStyle(2, 0x455A64);
        graphics.strokeRect(6, 6, 20, 20);
        
        // Safe handle
        graphics.fillStyle(0xFFD700);
        graphics.fillCircle(22, 16, 3);

        // Generate texture
        graphics.generateTexture('safe', 32, 32);
        graphics.destroy();
    }

    static generatePowerUpSprite(scene: Phaser.Scene, type: string): void {
        const graphics = scene.add.graphics();
        
        // Base circle
        graphics.fillStyle(0x4CAF50);
        graphics.fillCircle(16, 16, 12);
        
        // Icon based on type
        graphics.fillStyle(0xFFFFFF);
        switch(type) {
            case 'SPEED_BOOST':
                // Lightning bolt
                graphics.fillTriangle(12, 8, 20, 8, 16, 24);
                break;
            case 'STEALTH':
                // Eye shape
                graphics.fillEllipse(16, 16, 16, 8);
                break;
            case 'LOCK_MASTERY':
                // Key shape
                graphics.fillRect(10, 12, 12, 4);
                graphics.fillRect(18, 10, 4, 8);
                break;
        }

        // Generate texture
        graphics.generateTexture(`powerup_${type.toLowerCase()}`, 32, 32);
        graphics.destroy();
    }
}
