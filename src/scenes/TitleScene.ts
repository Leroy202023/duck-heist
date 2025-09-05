import { Scene } from 'phaser';

export class TitleScene extends Scene {
    private background!: Phaser.GameObjects.Graphics;
    private titleText!: Phaser.GameObjects.Text;
    private subtitleText!: Phaser.GameObjects.Text;
    private startButton!: Phaser.GameObjects.Container;
    private duckSprite!: Phaser.GameObjects.Graphics;
    private particles: Phaser.GameObjects.Particles.ParticleEmitter[] = [];

    constructor() {
        super({ key: 'TitleScene' });
    }

    create(): void {
        // Set up mobile-friendly scaling
        this.scale.setGameSize(800, 600);
        this.setupMobileScaling();

        // Create animated background
        this.createAnimatedBackground();

        // Create floating duck
        this.createFloatingDuck();

        // Create title with better styling
        this.createTitle();

        // Create main play button
        this.createPlayButton();

        // Create secondary buttons
        this.createSecondaryButtons();

        // Add particle effects
        this.createParticleEffects();

        // Add touch/click handlers
        this.setupInputHandlers();

        // Add background music placeholder
        this.setupAudio();

        // Add mobile indicator if on mobile
        this.createMobileIndicator();
    }

    private setupMobileScaling(): void {
        // Make it responsive for mobile
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        if (width < 600) {
            this.scale.setGameSize(400, 600);
        }
    }

    private createAnimatedBackground(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Create gradient background
        this.background = this.add.graphics();
        this.background.fillGradientStyle(0x1a1a2e, 0x16213e, 0x0f3460, 0x1a1a2e);
        this.background.fillRect(0, 0, width, height);

        // Add animated stars within visible area
        for (let i = 0; i < 30; i++) {
            const star = this.add.circle(
                Phaser.Math.Between(20, width - 20),
                Phaser.Math.Between(20, height * 0.6),
                Phaser.Math.Between(1, 3),
                0xffffff,
                Phaser.Math.Between(0.3, 0.8)
            );

            // Animate stars
            this.tweens.add({
                targets: star,
                alpha: 0.1,
                duration: Phaser.Math.Between(2000, 4000),
                yoyo: true,
                repeat: -1,
                delay: Phaser.Math.Between(0, 2000)
            });
        }
    }

    private createFloatingDuck(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Create a cute duck sprite using graphics
        this.duckSprite = this.add.graphics();

        // Duck body (yellow oval) - centered
        this.duckSprite.fillStyle(0xffd700);
        this.duckSprite.fillEllipse(width / 2, height * 0.4, 60, 40);

        // Duck head (smaller yellow circle)
        this.duckSprite.fillStyle(0xffd700);
        this.duckSprite.fillCircle(width / 2 - 20, height * 0.4 - 30, 25);

        // Duck beak (orange triangle)
        this.duckSprite.fillStyle(0xff8c00);
        this.duckSprite.fillTriangle(width / 2 - 35, height * 0.4 - 35, width / 2 - 35, height * 0.4 - 25, width / 2 - 45, height * 0.4 - 30);

        // Duck eye (black circle)
        this.duckSprite.fillStyle(0x000000);
        this.duckSprite.fillCircle(width / 2 - 25, height * 0.4 - 40, 3);

        // Duck wing (darker yellow)
        this.duckSprite.fillStyle(0xffa500);
        this.duckSprite.fillEllipse(width / 2 + 20, height * 0.4 - 10, 30, 20);

        // Add floating animation
        this.tweens.add({
            targets: this.duckSprite,
            y: height * 0.4 - 5,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Add gentle rotation
        this.tweens.add({
            targets: this.duckSprite,
            angle: 5,
            duration: 3000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    private createTitle(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Adjust font size based on screen width
        const titleFontSize = width < 600 ? '36px' : '48px';
        const subtitleFontSize = width < 600 ? '14px' : '18px';

        // Main title with better styling
        this.titleText = this.add.text(width / 2, height * 0.15, '🦆 DUCK HEIST 🦆', {
            fontSize: titleFontSize,
            fontFamily: 'Arial Black',
            color: '#ffffff',
            stroke: '#ff6b35',
            strokeThickness: 4,
            shadow: {
                offsetX: 2,
                offsetY: 2,
                color: '#000000',
                blur: 3,
                stroke: true,
                fill: true
            }
        }).setOrigin(0.5);

        // Add glow effect
        this.titleText.setShadow(0, 0, '#ff6b35', 8);

        // Subtitle
        this.subtitleText = this.add.text(width / 2, height * 0.25, 'STEALTH • ACTION • DUCKS', {
            fontSize: subtitleFontSize,
            fontFamily: 'Arial',
            color: '#ff6b35',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Animate title entrance
        this.titleText.setAlpha(0);
        this.subtitleText.setAlpha(0);

        this.tweens.add({
            targets: this.titleText,
            alpha: 1,
            y: height * 0.13,
            duration: 1000,
            ease: 'Bounce.easeOut',
            delay: 500
        });

        this.tweens.add({
            targets: this.subtitleText,
            alpha: 1,
            duration: 800,
            delay: 1000
        });
    }

    private createPlayButton(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Adjust button size based on screen width
        const buttonWidth = width < 600 ? 160 : 200;
        const buttonHeight = width < 600 ? 50 : 60;
        const buttonFontSize = width < 600 ? '20px' : '24px';
        const buttonX = (width - buttonWidth) / 2;
        const buttonY = height * 0.55;

        // Create main play button
        const buttonBg = this.add.graphics();
        buttonBg.fillStyle(0xff6b35);
        buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 25);

        buttonBg.lineStyle(3, 0xffffff);
        buttonBg.strokeRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 25);

        const buttonText = this.add.text(width / 2, buttonY + buttonHeight / 2, '🎯 PLAY NOW', {
            fontSize: buttonFontSize,
            fontFamily: 'Arial Black',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.startButton = this.add.container(width / 2, buttonY + buttonHeight / 2, [buttonBg, buttonText]);
        this.startButton.setInteractive(
            new Phaser.Geom.Rectangle(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight),
            Phaser.Geom.Rectangle.Contains
        );

        // Button animations
        this.startButton.on('pointerover', () => {
            this.tweens.add({
                targets: this.startButton,
                scale: 1.05,
                duration: 200
            });
            buttonBg.clear();
            buttonBg.fillStyle(0xff8c42);
            buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 25);
            buttonBg.lineStyle(3, 0xffffff);
            buttonBg.strokeRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 25);
        });

        this.startButton.on('pointerout', () => {
            this.tweens.add({
                targets: this.startButton,
                scale: 1,
                duration: 200
            });
            buttonBg.clear();
            buttonBg.fillStyle(0xff6b35);
            buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 25);
            buttonBg.lineStyle(3, 0xffffff);
            buttonBg.strokeRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 25);
        });

        this.startButton.on('pointerdown', () => {
            this.startGame();
        });
    }

    private createSecondaryButtons(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const buttonFontSize = width < 600 ? '14px' : '16px';
        const startY = height * 0.7;
        const spacing = width < 600 ? 35 : 40;

        const buttons = [
            { text: '🏆 LEADERBOARD', y: startY },
            { text: '⚙️ SETTINGS', y: startY + spacing },
            { text: '📚 TUTORIAL', y: startY + spacing * 2 }
        ];

        buttons.forEach((button, index) => {
            const buttonText = this.add.text(width / 2, button.y, button.text, {
                fontSize: buttonFontSize,
                fontFamily: 'Arial',
                color: '#cccccc'
            })
            .setOrigin(0.5)
            .setInteractive()
            .on('pointerover', () => {
                buttonText.setColor('#ffffff');
                buttonText.setScale(1.05);
            })
            .on('pointerout', () => {
                buttonText.setColor('#cccccc');
                buttonText.setScale(1);
            })
            .on('pointerdown', () => {
                this.handleSecondaryButton(button.text);
            });

            // Animate entrance
            buttonText.setAlpha(0);
            this.tweens.add({
                targets: buttonText,
                alpha: 1,
                x: width / 2,
                duration: 600,
                delay: 1500 + (index * 200),
                ease: 'Back.easeOut'
            });
        });
    }

    private createParticleEffects(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Create particle system for floating elements
        const particles = this.add.particles(0, 0, 'particle', {
            x: { min: 0, max: width },
            y: height,
            lifespan: 6000,
            speedY: { min: -30, max: -60 },
            scale: { start: 0.05, end: 0 },
            alpha: { start: 0.6, end: 0 },
            frequency: 300,
            quantity: 1
        });

        this.particles.push(particles);
    }

    private setupInputHandlers(): void {
        const height = this.cameras.main.height;

        // Enhanced mobile touch handling
        if (this.sys.game.device.os.android || this.sys.game.device.os.iOS) {
            // Mobile-specific touch gestures
            this.setupMobileGestures();
        }

        // Touch/click anywhere to start (mobile friendly)
        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            if (pointer.y > height * 0.5) { // Only if clicking below the title area
                this.startGame();
            }
        });

        // Keyboard support
        this.input.keyboard?.on('keydown-SPACE', () => {
            this.startGame();
        });
        this.input.keyboard?.on('keydown-ENTER', () => {
            this.startGame();
        });
    }

    private setupMobileGestures(): void {
        let startY = 0;
        let startTime = 0;

        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            startY = pointer.y;
            startTime = this.time.now;
        });

        this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
            const deltaY = startY - pointer.y;
            const deltaTime = this.time.now - startTime;

            // Swipe down to refresh/start
            if (deltaY < -100 && deltaTime < 500) {
                this.startGame();
            }
        });

        // Double tap to start
        let lastTap = 0;
        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            const currentTime = this.time.now;
            const tapGap = currentTime - lastTap;

            if (tapGap < 300 && tapGap > 0) {
                this.startGame();
            }
            lastTap = currentTime;
        });
    }

    private setupAudio(): void {
        // Placeholder for background music
        // this.sound.add('titleMusic').play({ loop: true, volume: 0.3 });
    }

    private createMobileIndicator(): void {
        // Only show on mobile devices
        if (this.sys.game.device.os.android || this.sys.game.device.os.iOS) {
            const width = this.cameras.main.width;
            const height = this.cameras.main.height;

            const mobileText = this.add.text(width - 10, 10, '📱 MOBILE', {
                fontSize: '12px',
                fontFamily: 'Arial',
                color: '#ff6b35',
                fontStyle: 'bold'
            }).setOrigin(1, 0);

            // Add subtle animation
            this.tweens.add({
                targets: mobileText,
                alpha: 0.7,
                duration: 1000,
                yoyo: true,
                repeat: -1
            });

            // Add touch gesture hints
            const hintText = this.add.text(width / 2, height - 30, '👆 Tap or Swipe Down to Start', {
                fontSize: '14px',
                fontFamily: 'Arial',
                color: '#cccccc',
                align: 'center'
            }).setOrigin(0.5);

            this.tweens.add({
                targets: hintText,
                alpha: 0.8,
                duration: 1500,
                yoyo: true,
                repeat: -1
            });
        }
    }

    private startGame(): void {
        // Add click sound effect
        // this.sound.add('click').play();

        // Transition animation
        this.cameras.main.fade(500, 0, 0, 0);
        this.tweens.add({
            targets: this.duckSprite,
            scale: 0,
            angle: 360,
            duration: 500,
            ease: 'Back.easeIn'
        });

        this.time.delayedCall(500, () => {
            this.scene.start('MainMenuScene');
        });
    }

    private handleSecondaryButton(buttonText: string): void {
        switch (buttonText) {
            case '🏆 LEADERBOARD':
                // this.scene.start('LeaderboardScene');
                break;
            case '⚙️ SETTINGS':
                this.scene.start('OptionsScene');
                break;
            case '📚 TUTORIAL':
                this.scene.start('TutorialScene');
                break;
        }
    }

    update(): void {
        // Gentle background animation
        if (this.background) {
            const time = this.time.now * 0.001;
            // Subtle color shifting
        }
    }
}
