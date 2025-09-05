import { Scene } from 'phaser';

export class PauseScene extends Scene {
    constructor() {
        super({ key: 'PauseScene' });
    }

    create(): void {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        // Add semi-transparent dark overlay
        this.add.rectangle(0, 0,
            this.cameras.main.width,
            this.cameras.main.height,
            0x000000, 0.7
        ).setOrigin(0);

        // Pause title
        this.add.text(centerX, 100, 'PAUSED', {
            fontSize: '48px',
            fontStyle: 'bold',
            color: '#ffffff'
        }).setOrigin(0.5);

        // Create menu items
        const menuItems = [
            { text: 'Resume', callback: () => this.resumeGame() },
            { text: 'Restart Level', callback: () => this.restartLevel() },
            { text: 'Level Select', callback: () => this.exitToLevelSelect() },
            { text: 'Main Menu', callback: () => this.exitToMainMenu() }
        ];

        menuItems.forEach((item, index) => {
            const menuItem = this.add.text(centerX, 250 + index * 60, item.text, {
                fontSize: '32px',
                color: '#ffffff'
            })
            .setOrigin(0.5)
            .setInteractive()
            .on('pointerover', () => {
                menuItem.setScale(1.1);
                menuItem.setColor('#ffff00');
            })
            .on('pointerout', () => {
                menuItem.setScale(1);
                menuItem.setColor('#ffffff');
            })
            .on('pointerdown', item.callback.bind(this));
        });

        // Add controls text
        this.add.text(centerX, 550, 'ESC - Resume | ENTER - Restart', {
            fontSize: '20px',
            color: '#888888'
        }).setOrigin(0.5);

        // Add keyboard controls
        this.input.keyboard?.on('keydown-ESC', () => this.resumeGame());
        this.input.keyboard?.on('keydown-ENTER', () => this.restartLevel());

        // Stop all animations and physics in the game scene
        const gameScene = this.scene.get('GameScene');
        gameScene.physics.pause();
        gameScene.anims.pauseAll();
    }

    private resumeGame(): void {
        // Resume animations and physics in the game scene
        const gameScene = this.scene.get('GameScene');
        gameScene.physics.resume();
        gameScene.anims.resumeAll();

        // Stop and hide the pause scene
        this.scene.stop();
    }

    private restartLevel(): void {
        // Resume physics before changing scene to prevent issues
        const gameScene = this.scene.get('GameScene');
        gameScene.physics.resume();
        
        // Restart the current level
        this.scene.stop();
        this.scene.stop('GameScene');
        this.scene.start('GameScene');
    }

    private exitToLevelSelect(): void {
        // Show confirmation dialog
        this.showConfirmationDialog('Exit to Level Select?',
            () => {
                this.scene.stop();
                this.scene.stop('GameScene');
                this.scene.start('LevelSelectScene');
            }
        );
    }

    private exitToMainMenu(): void {
        // Show confirmation dialog
        this.showConfirmationDialog('Exit to Main Menu?',
            () => {
                this.scene.stop();
                this.scene.stop('GameScene');
                this.scene.start('TitleScene');
            }
        );
    }

    private showConfirmationDialog(message: string, onConfirm: () => void): void {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;

        // Create dialog background
        const dialogBg = this.add.rectangle(centerX, centerY, 400, 200, 0x000000)
            .setStrokeStyle(2, 0xffffff);

        // Add message text
        const messageText = this.add.text(centerX, centerY - 40, message, {
            fontSize: '24px',
            color: '#ffffff'
        }).setOrigin(0.5);

        // Add buttons
        const confirmButton = this.add.text(centerX - 60, centerY + 40, 'Yes', {
            fontSize: '24px',
            color: '#ffffff',
            backgroundColor: '#006400',
            padding: { x: 20, y: 10 }
        })
        .setOrigin(0.5)
        .setInteractive()
        .on('pointerover', () => confirmButton.setScale(1.1))
        .on('pointerout', () => confirmButton.setScale(1))
        .on('pointerdown', () => {
            onConfirm();
            this.cleanupDialog([dialogBg, messageText, confirmButton, cancelButton]);
        });

        const cancelButton = this.add.text(centerX + 60, centerY + 40, 'No', {
            fontSize: '24px',
            color: '#ffffff',
            backgroundColor: '#640000',
            padding: { x: 20, y: 10 }
        })
        .setOrigin(0.5)
        .setInteractive()
        .on('pointerover', () => cancelButton.setScale(1.1))
        .on('pointerout', () => cancelButton.setScale(1))
        .on('pointerdown', () => {
            this.cleanupDialog([dialogBg, messageText, confirmButton, cancelButton]);
        });

        // Add keyboard controls for dialog
        const keyHandler = (event: KeyboardEvent) => {
            if (event.key === 'Enter') {
                onConfirm();
                this.cleanupDialog([dialogBg, messageText, confirmButton, cancelButton]);
            } else if (event.key === 'Escape') {
                this.cleanupDialog([dialogBg, messageText, confirmButton, cancelButton]);
            }
        };

        window.addEventListener('keydown', keyHandler);

        // Store the keyHandler so we can remove it later
        this.data.set('dialogKeyHandler', keyHandler);
    }

    private cleanupDialog(elements: Phaser.GameObjects.GameObject[]): void {
        // Remove keyboard handler
        const keyHandler = this.data.get('dialogKeyHandler');
        if (keyHandler) {
            window.removeEventListener('keydown', keyHandler);
            this.data.remove('dialogKeyHandler');
        }

        // Destroy dialog elements
        elements.forEach(element => element.destroy());
    }
}
