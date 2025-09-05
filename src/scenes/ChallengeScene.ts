import { Scene } from 'phaser';

export class ChallengeScene extends Scene {
    private background!: Phaser.GameObjects.Graphics;
    private titleText!: Phaser.GameObjects.Text;
    private challengeButtons: Phaser.GameObjects.Container[] = [];
    private backButton!: Phaser.GameObjects.Container;

    constructor() {
        super({ key: 'ChallengeScene' });
    }

    create(): void {
        // Set up mobile-friendly scaling
        this.setupMobileScaling();

        // Create animated background
        this.createAnimatedBackground();

        // Create title
        this.createTitle();

        // Create challenge buttons
        this.createChallengeButtons();

        // Create back button
        this.createBackButton();

        // Setup input handlers
        this.setupInputHandlers();
    }

    private setupMobileScaling(): void {
        const width = this.cameras.main.width;
        if (width < 600) {
            this.scale.setGameSize(400, 600);
        }
    }

    private createAnimatedBackground(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Create gradient background
        this.background = this.add.graphics();
        this.background.fillGradientStyle(0x667eea, 0x764ba2, 0xf093fb, 0x667eea);
        this.background.fillRect(0, 0, width, height);

        // Add animated particles within visible area
        for (let i = 0; i < 30; i++) {
            const particle = this.add.circle(
                Phaser.Math.Between(20, width - 20),
                Phaser.Math.Between(20, height - 20),
                Phaser.Math.Between(2, 6),
                Phaser.Math.Between(0x667eea, 0xf093fb),
                0.6
            );

            // Animate particles
            this.tweens.add({
                targets: particle,
                x: particle.x + Phaser.Math.Between(-100, 100),
                y: particle.y + Phaser.Math.Between(-100, 100),
                alpha: 0.2,
                duration: Phaser.Math.Between(4000, 8000),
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
        const titleFontSize = width < 600 ? '28px' : '32px';
        const subtitleFontSize = width < 600 ? '14px' : '16px';

        // Main title
        this.titleText = this.add.text(width / 2, height * 0.08, '⚡ DAILY CHALLENGES ⚡', {
            fontSize: titleFontSize,
            fontFamily: 'Arial Black',
            color: '#ffffff',
            stroke: '#ff6b35',
            strokeThickness: 3,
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
        const subtitle = this.add.text(width / 2, height * 0.13, 'Test your duck skills!', {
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

    private createChallengeButtons(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const challenges = [
            {
                title: 'Speed Demon',
                description: 'Complete level in under 2 minutes',
                reward: '500 coins',
                difficulty: 'Hard',
                icon: '⚡',
                color: 0xff6b35,
                completed: false
            },
            {
                title: 'Stealth Master',
                description: 'Avoid all guards',
                reward: '300 coins',
                difficulty: 'Medium',
                icon: '👤',
                color: 0x4ecdc4,
                completed: true
            },
            {
                title: 'Treasure Hunter',
                description: 'Collect all items',
                reward: '400 coins',
                difficulty: 'Easy',
                icon: '💎',
                color: 0x45b7d1,
                completed: false
            },
            {
                title: 'Perfect Heist',
                description: 'No alarms, max score',
                reward: '1000 coins',
                difficulty: 'Expert',
                icon: '🏆',
                color: 0xf093fb,
                completed: false
            }
        ];

        const startY = height * 0.18;
        const buttonHeight = height < 600 ? 75 : 90;
        const buttonWidth = width < 600 ? 320 : 350;
        const buttonSpacing = buttonHeight + 15;

        challenges.forEach((challenge, index) => {
            const buttonY = startY + (index * buttonSpacing);
            const buttonX = (width - buttonWidth) / 2;

            // Create button background
            const buttonBg = this.add.graphics();
            buttonBg.fillStyle(challenge.color);
            buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 15);

            if (challenge.completed) {
                buttonBg.lineStyle(4, 0x32cd32); // Green border for completed
            } else {
                buttonBg.lineStyle(3, 0xffffff, 0.8);
            }
            buttonBg.strokeRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 15);

            // Create button content
            const iconText = this.add.text(buttonX + 25, buttonY + buttonHeight * 0.3, challenge.icon, {
                fontSize: '28px'
            }).setOrigin(0.5);

            const titleText = this.add.text(buttonX + 55, buttonY + buttonHeight * 0.2, challenge.title, {
                fontSize: width < 600 ? '16px' : '18px',
                fontFamily: 'Arial Black',
                color: '#ffffff'
            }).setOrigin(0, 0.5);

            const descText = this.add.text(buttonX + 55, buttonY + buttonHeight * 0.4, challenge.description, {
                fontSize: width < 600 ? '11px' : '12px',
                fontFamily: 'Arial',
                color: '#ffffff'
            }).setOrigin(0, 0.5).setAlpha(0.9);

            const rewardText = this.add.text(buttonX + 55, buttonY + buttonHeight * 0.65, `Reward: ${challenge.reward}`, {
                fontSize: width < 600 ? '10px' : '11px',
                fontFamily: 'Arial',
                color: '#ffff00'
            }).setOrigin(0, 0.5);

            const difficultyText = this.add.text(buttonX + buttonWidth - 20, buttonY + buttonHeight * 0.25, challenge.difficulty, {
                fontSize: width < 600 ? '11px' : '12px',
                fontFamily: 'Arial Black',
                color: challenge.difficulty === 'Expert' ? '#ff4444' :
                       challenge.difficulty === 'Hard' ? '#ff8844' :
                       challenge.difficulty === 'Medium' ? '#ffaa44' : '#44ff44'
            }).setOrigin(1, 0.5);

            // Completion indicator
            let statusIcon: Phaser.GameObjects.Text;
            if (challenge.completed) {
                statusIcon = this.add.text(buttonX + buttonWidth - 20, buttonY + buttonHeight * 0.6, '✅', {
                    fontSize: '20px'
                }).setOrigin(1, 0.5);
            } else {
                statusIcon = this.add.text(buttonX + buttonWidth - 20, buttonY + buttonHeight * 0.6, '🔒', {
                    fontSize: '20px'
                }).setOrigin(1, 0.5);
            }

            // Create button container
            const button = this.add.container(width / 2, buttonY + buttonHeight / 2,
                [buttonBg, iconText, titleText, descText, rewardText, difficultyText, statusIcon]);

            if (!challenge.completed) {
                button.setInteractive(
                    new Phaser.Geom.Rectangle(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight),
                    Phaser.Geom.Rectangle.Contains
                );

                // Button animations
                button.on('pointerover', () => {
                    this.tweens.add({
                        targets: button,
                        scale: 1.02,
                        duration: 200
                    });
                });

                button.on('pointerout', () => {
                    this.tweens.add({
                        targets: button,
                        scale: 1,
                        duration: 200
                    });
                });

                button.on('pointerdown', () => {
                    this.startChallenge(challenge);
                });
            }

            this.challengeButtons.push(button);

            // Animate button entrance
            button.setAlpha(0);
            button.setX(width * 0.2);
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

    private createBackButton(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Adjust button size based on screen width
        const buttonWidth = width < 600 ? 90 : 100;
        const buttonHeight = width < 600 ? 35 : 40;
        const buttonFontSize = width < 600 ? '14px' : '16px';
        const buttonX = width * 0.08;
        const buttonY = height * 0.08;

        // Create back button
        const buttonBg = this.add.graphics();
        buttonBg.fillStyle(0x666666);
        buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 20);

        buttonBg.lineStyle(2, 0xffffff);
        buttonBg.strokeRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 20);

        const buttonText = this.add.text(buttonX + buttonWidth / 2, buttonY + buttonHeight / 2, '← Back', {
            fontSize: buttonFontSize,
            fontFamily: 'Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.backButton = this.add.container(buttonX + buttonWidth / 2, buttonY + buttonHeight / 2, [buttonBg, buttonText]);
        this.backButton.setInteractive(
            new Phaser.Geom.Rectangle(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight),
            Phaser.Geom.Rectangle.Contains
        );

        // Button animations
        this.backButton.on('pointerover', () => {
            this.tweens.add({
                targets: this.backButton,
                scale: 1.05,
                duration: 200
            });
            buttonBg.clear();
            buttonBg.fillStyle(0x888888);
            buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 20);
            buttonBg.lineStyle(2, 0xffffff);
            buttonBg.strokeRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 20);
        });

        this.backButton.on('pointerout', () => {
            this.tweens.add({
                targets: this.backButton,
                scale: 1,
                duration: 200
            });
            buttonBg.clear();
            buttonBg.fillStyle(0x666666);
            buttonBg.fillRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 20);
            buttonBg.lineStyle(2, 0xffffff);
            buttonBg.strokeRoundedRect(buttonX, buttonY, buttonWidth, buttonHeight, 20);
        });

        this.backButton.on('pointerdown', () => {
            this.scene.start('MainMenuScene');
        });
    }

    private setupInputHandlers(): void {
        // Keyboard navigation
        this.input.keyboard?.on('keydown-ESC', () => {
            this.scene.start('MainMenuScene');
        });

        // Mobile swipe support
        this.setupSwipeHandlers();
    }

    private setupSwipeHandlers(): void {
        let startX = 0;

        this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
            startX = pointer.x;
        });

        this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
            const deltaX = pointer.x - startX;
            if (Math.abs(deltaX) > 100) { // Minimum swipe distance
                if (deltaX > 0) {
                    // Swipe right - go back
                    this.scene.start('MainMenuScene');
                }
            }
        });
    }

    private startChallenge(challenge: any): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Add transition effect
        this.cameras.main.fade(300, 0, 0, 0);

        // For now, just start the level select scene
        // In a real implementation, you'd pass challenge parameters
        this.time.delayedCall(300, () => {
            this.scene.start('LevelSelectScene');
        });

        // Show challenge start message
        const startMessage = this.add.text(width / 2, height / 2, `Starting: ${challenge.title}`, {
            fontSize: width < 600 ? '20px' : '24px',
            fontFamily: 'Arial Black',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5);

        this.tweens.add({
            targets: startMessage,
            alpha: 0,
            y: height * 0.4,
            duration: 1000,
            delay: 500,
            onComplete: () => startMessage.destroy()
        });
    }

    update(): void {
        // Gentle background animations
        const time = this.time.now * 0.001;

        // Subtle pulsing effect on title
        if (this.titleText) {
            const scale = 1 + Math.sin(time * 2) * 0.02;
            this.titleText.setScale(scale);
        }
    }
}
