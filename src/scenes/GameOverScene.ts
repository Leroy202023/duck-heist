import { Scene } from 'phaser';

interface GameOverData {
    reason?: string;
    score?: number;
    level?: string;
}

export class GameOverScene extends Scene {
    private reason?: string;
    private score?: number;
    private level?: string;

    constructor() {
        super({ key: 'GameOverScene' });
    }

    init(data: GameOverData): void {
        this.reason = data.reason || 'You were caught!';
        this.score = data.score;
        this.level = data.level;
    }

    create(): void {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        // Add dark overlay with fade in
        const overlay = this.add.rectangle(0, 0,
            this.cameras.main.width,
            this.cameras.main.height,
            0x000000, 0
        ).setOrigin(0);

        this.tweens.add({
            targets: overlay,
            alpha: 0.8,
            duration: 1000,
            ease: 'Power2'
        });

        // Game Over text with scale and rotation effect
        const gameOverText = this.add.text(centerX, 150, 'GAME OVER', {
            fontSize: '64px',
            fontStyle: 'bold',
            color: '#ff0000'
        }).setOrigin(0.5).setAlpha(0);

        // Reason text
        const reasonText = this.add.text(centerX, 250, this.reason || '', {
            fontSize: '32px',
            color: '#ffffff'
        }).setOrigin(0.5).setAlpha(0);

        // Score display if available
        if (this.score !== undefined) {
            const scoreText = this.add.text(centerX, 350,
                `Final Score: ${this.score}`, {
                fontSize: '48px',
                color: '#ffff00'
            }).setOrigin(0.5).setAlpha(0);

            this.tweens.add({
                targets: scoreText,
                alpha: 1,
                y: 330,
                duration: 1000,
                delay: 1500,
                ease: 'Power2'
            });
        }

        // Create menu options
        const menuItems = [
            { text: 'Try Again', callback: () => this.retryLevel() },
            { text: 'Level Select', callback: () => this.scene.start('LevelSelectScene') },
            { text: 'Main Menu', callback: () => this.scene.start('TitleScene') }
        ];

        menuItems.forEach((item, index) => {
            const y = 450 + index * 50;
            const menuItem = this.add.text(centerX, y, item.text, {
                fontSize: '32px',
                color: '#ffffff'
            })
            .setOrigin(0.5)
            .setAlpha(0)
            .setInteractive()
            .on('pointerover', () => {
                menuItem.setScale(1.1);
                menuItem.setColor('#ffff00');
            })
            .on('pointerout', () => {
                menuItem.setScale(1);
                menuItem.setColor('#ffffff');
            })
            .on('pointerdown', item.callback);

            // Fade in menu items one by one
            this.tweens.add({
                targets: menuItem,
                alpha: 1,
                y: y - 10,
                duration: 500,
                delay: 2000 + index * 200,
                ease: 'Power2'
            });
        });

        // Add dramatic animations
        this.tweens.add({
            targets: gameOverText,
            alpha: { from: 0, to: 1 },
            scale: { from: 2, to: 1 },
            angle: { from: -10, to: 0 },
            duration: 1000,
            ease: 'Power2'
        });

        this.tweens.add({
            targets: reasonText,
            alpha: 1,
            y: 230,
            duration: 1000,
            delay: 750,
            ease: 'Power2'
        });

        // Add screen shake effect
        this.cameras.main.shake(500, 0.01);

        // Add keyboard controls
        this.input.keyboard?.on('keydown-SPACE', () => this.retryLevel());
        this.input.keyboard?.on('keydown-ESC', () => this.scene.start('TitleScene'));

        // Add dramatic sound effect
        // this.sound.play('game-over-sound');

        // Add particles for effect
        const particles = this.add.particles(0, 0, 'pixel', {
            lifespan: 1000,
            speed: { min: 100, max: 200 },
            scale: { start: 2, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: 0xff0000,
            blendMode: 'ADD',
            emitting: false
        });

        // Emit particles in a burst
        particles.emitParticleAt(centerX, centerY, 50);
    }

    private retryLevel(): void {
        if (this.level) {
            this.scene.start(this.level);
        } else {
            this.scene.start('LevelSelectScene');
        }
    }
}
