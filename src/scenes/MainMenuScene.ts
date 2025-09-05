import { Scene } from 'phaser';
import { gameConfig } from '../core/config';

export class MainMenuScene extends Scene {
    private background!: Phaser.GameObjects.Graphics;
    private titleText!: Phaser.GameObjects.Text;
    private menuButtons: Phaser.GameObjects.Container[] = [];
    private selectedIndex: number = 0;
    private duckIcons: Phaser.GameObjects.Graphics[] = [];

    constructor() {
        super({ key: 'MainMenuScene' });
    }

    create(): void {
        // Set up mobile-friendly scaling
        this.setupMobileScaling();

        // Create animated background
        this.createAnimatedBackground();

        // Create title
        this.createTitle();

        // Create menu buttons
        this.createMenuButtons();

        // Create decorative duck icons
        this.createDecorativeDucks();

        // Setup input handlers
        this.setupInputHandlers();

        // Add particle effects
        this.createParticleEffects();
    }

    private setupMobileScaling(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        
        const defaultWidth = 800;
        const defaultHeight = 600;
        
        // Calculate scaling factor based on screen size
        const scaleX = width / defaultWidth;
        const scaleY = height / defaultHeight;
        const scale = Math.min(scaleX, scaleY);
        
        // Set up camera to center content
        this.cameras.main.setZoom(scale);
        this.cameras.main.centerOn(defaultWidth / 2, defaultHeight / 2);
    }

    private createAnimatedBackground(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Create gradient background
        this.background = this.add.graphics();
        this.background.fillGradientStyle(0x2d1b69, 0x11998e, 0x38ef7d, 0x2d1b69);
        this.background.fillRect(0, 0, width, height);

        // Add animated geometric shapes within visible area
        for (let i = 0; i < 20; i++) {
            const shape = this.add.graphics();
            shape.fillStyle(Phaser.Math.Between(0x4facfe, 0x00f2fe), 0.1);
            shape.fillCircle(
                Phaser.Math.Between(20, width - 20),
                Phaser.Math.Between(20, height - 20),
                Phaser.Math.Between(20, 80)
            );

            // Animate shapes
            this.tweens.add({
                targets: shape,
                x: shape.x + Phaser.Math.Between(-50, 50),
                y: shape.y + Phaser.Math.Between(-50, 50),
                alpha: 0.05,
                duration: Phaser.Math.Between(3000, 6000),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
    }

    private createTitle(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Adjust font size based on screen width
        const titleFontSize = width < 600 ? '28px' : '36px';
        const subtitleFontSize = width < 600 ? '14px' : '16px';

        // Main title with better styling
        this.titleText = this.add.text(width / 2, height * 0.08, '🎯 MISSION SELECT 🎯', {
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

        // Subtitle
        const subtitle = this.add.text(width / 2, height * 0.13, 'Choose Your Heist Adventure', {
            fontSize: subtitleFontSize,
            fontFamily: 'Arial',
            color: '#ff6b35',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Animate entrance
        this.titleText.setAlpha(0);
        subtitle.setAlpha(0);

        this.tweens.add({
            targets: this.titleText,
            alpha: 1,
            y: height * 0.07,
            duration: 800,
            ease: 'Bounce.easeOut',
            delay: 200
        });

        this.tweens.add({
            targets: subtitle,
            alpha: 1,
            duration: 600,
            delay: 600
        });
    }

    private createMenuButtons(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const menuOptions = [
            {
                text: '🦆 DUCK FARM',
                description: 'Build your duck empire!',
                scene: 'GameScene',
                color: 0xffd700,
                icon: '🦆'
            },
            {
                text: '🎓 TUTORIAL',
                description: 'Learn the ropes',
                scene: 'TutorialScene',
                color: 0x4ecdc4,
                icon: '📚'
            },
            {
                text: '🏆 CHALLENGES',
                description: 'Test your skills',
                scene: 'ChallengeScene',
                color: 0x45b7d1,
                icon: '⚡'
            },
            {
                text: '⚙️ SETTINGS',
                description: 'Customize your experience',
                scene: 'OptionsScene',
                color: 0x96ceb4,
                icon: '🔧'
            },
            {
                text: '📊 STATS',
                description: 'View your progress',
                scene: 'StatsScene',
                color: 0xfeca57,
                icon: '📈'
            }
        ];

        const startY = height * 0.2;
        const buttonHeight = height < 600 ? 45 : 80;
        const buttonWidth = width < 600 ? 240 : 300;
        const buttonSpacing = buttonHeight + 10;

        menuOptions.forEach((option, index) => {
            const buttonY = startY + (index * buttonSpacing);
            const buttonX = (width - buttonWidth) / 2;

            // Create button background
            const buttonBg = this.add.graphics();
            buttonBg.fillStyle(option.color);
            buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 15);

            buttonBg.lineStyle(3, 0xffffff, 0.8);
            buttonBg.strokeRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 15);

            // Create button content
            const iconText = this.add.text(buttonX + 25, buttonY + buttonHeight * 0.3, option.icon, {
                fontSize: '20px'
            }).setOrigin(0.5);

            const titleText = this.add.text(buttonX + 50, buttonY + buttonHeight * 0.2, option.text, {
                fontSize: width < 600 ? '14px' : '18px',
                fontFamily: 'Arial Black',
                color: '#ffffff'
            }).setOrigin(0, 0.5);

            const descText = this.add.text(buttonX + 50, buttonY + buttonHeight * 0.5, option.description, {
                fontSize: width < 600 ? '10px' : '12px',
                fontFamily: 'Arial',
                color: '#ffffff'
            }).setOrigin(0, 0.5).setAlpha(0.8);

            // Create button container
            const button = this.add.container(width / 2, buttonY + buttonHeight / 2, [buttonBg, iconText, titleText, descText]);
            button.setInteractive(
                new Phaser.Geom.Rectangle(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight),
                Phaser.Geom.Rectangle.Contains
            );

            // Button animations
            button.on('pointerover', () => {
                this.tweens.add({
                    targets: button,
                    scale: 1.05,
                    duration: 200
                });
                buttonBg.clear();
                buttonBg.fillStyle(0xffffff); // Use white for hover effect
                buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 15);
                buttonBg.lineStyle(3, option.color);
                buttonBg.strokeRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 15);
            });

            button.on('pointerout', () => {
                this.tweens.add({
                    targets: button,
                    scale: 1,
                    duration: 200
                });
                buttonBg.clear();
                buttonBg.fillStyle(option.color);
                buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 15);
                buttonBg.lineStyle(3, 0xffffff, 0.8);
                buttonBg.strokeRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 15);
            });

            button.on('pointerdown', () => {
                this.selectOption(option.scene);
            });

            this.menuButtons.push(button);

            // Animate button entrance
            button.setAlpha(0);
            button.setX(width * 0.3);
            this.tweens.add({
                targets: button,
                alpha: 1,
                x: width / 2,
                duration: 600,
                delay: 800 + (index * 150),
                ease: 'Back.easeOut'
            });
        });
    }

    private createDecorativeDucks(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Add floating duck decorations within visible area
        const positions = [
            { x: width * 0.1, y: height * 0.25 },
            { x: width * 0.9, y: height * 0.4 },
            { x: width * 0.15, y: height * 0.7 },
            { x: width * 0.85, y: height * 0.6 }
        ];

        positions.forEach((pos, index) => {
            const duck = this.add.graphics();
            duck.fillStyle(0xffd700);
            duck.fillCircle(pos.x, pos.y, 15);
            duck.fillStyle(0xff8c00);
            duck.fillTriangle(pos.x - 10, pos.y - 5, pos.x - 10, pos.y + 5, pos.x - 20, pos.y);

            this.duckIcons.push(duck);

            // Animate ducks
            this.tweens.add({
                targets: duck,
                y: pos.y - 10,
                duration: 2000 + (index * 500),
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
                delay: index * 300
            });
        });
    }

    private createParticleEffects(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Create floating particles within visible area
        const particles = this.add.particles(0, 0, 'particle', {
            x: { min: 0, max: width },
            y: 0,
            lifespan: 4000,
            speedY: { min: 20, max: 50 },
            scale: { start: 0.05, end: 0 },
            alpha: { start: 0.6, end: 0 },
            frequency: 300,
            quantity: 1,
            tint: [0xff6b35, 0x4ecdc4, 0x45b7d1, 0x96ceb4, 0xfeca57]
        });
    }

    private setupInputHandlers(): void {
        // Keyboard navigation
        this.input.keyboard?.on('keydown-UP', () => {
            this.selectedIndex = Math.max(0, this.selectedIndex - 1);
            this.updateSelection();
        });

        this.input.keyboard?.on('keydown-DOWN', () => {
            this.selectedIndex = Math.min(this.menuButtons.length - 1, this.selectedIndex + 1);
            this.updateSelection();
        });

        this.input.keyboard?.on('keydown-ENTER', () => {
            this.selectCurrentOption();
        });

        this.input.keyboard?.on('keydown-SPACE', () => {
            this.selectCurrentOption();
        });

        this.input.keyboard?.on('keydown-ESC', () => {
            this.scene.start('TitleScene');
        });

        // Touch/swipe support for mobile
        this.setupSwipeHandlers();
    }

    private setupSwipeHandlers(): void {
        let startY = 0;

        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            startY = pointer.y;
        });

        this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
            const deltaY = startY - pointer.y;
            if (Math.abs(deltaY) > 50) { // Minimum swipe distance
                if (deltaY > 0) {
                    // Swipe up
                    this.selectedIndex = Math.max(0, this.selectedIndex - 1);
                } else {
                    // Swipe down
                    this.selectedIndex = Math.min(this.menuButtons.length - 1, this.selectedIndex + 1);
                }
                this.updateSelection();
            }
        });
    }

    private updateSelection(): void {
        // Visual feedback for selected button
        this.menuButtons.forEach((button, index) => {
            const scale = index === this.selectedIndex ? 1.05 : 1;
            this.tweens.add({
                targets: button,
                scale: scale,
                duration: 200
            });
        });
    }

    private selectCurrentOption(): void {
        const selectedButton = this.menuButtons[this.selectedIndex];
        if (selectedButton) {
            // Trigger the pointerdown event
            selectedButton.emit('pointerdown');
        }
    }

    private selectOption(sceneKey: string): void {
        // Add transition effect
        this.cameras.main.fade(300, 0, 0, 0);

        // Play selection sound (placeholder)
        // this.sound.add('select').play();

        this.time.delayedCall(300, () => {
            this.scene.start(sceneKey);
        });
    }

    update(): void {
        // Gentle animations
        const time = this.time.now * 0.001;

        // Animate background
        if (this.background) {
            // Subtle pulsing effect
        }

        // Animate duck icons
        this.duckIcons.forEach((duck, index) => {
            duck.setAngle(Math.sin(time + index) * 5);
        });
    }
}
