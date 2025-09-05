import { Scene } from 'phaser';
import { SaveManager } from '../managers/SaveManager';
import { Settings } from '../types/Settings';

export class OptionsScene extends Scene {
    private saveManager: SaveManager;
    private currentTab: string = 'gameplay';
    private sliders: { [key: string]: Phaser.GameObjects.Container } = {};
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

    constructor() {
        super({ key: 'OptionsScene' });
        this.saveManager = new SaveManager();
    }

    create(): void {
        // Create background
        this.createBackground();

        // Create title
        this.createTitle();

        // Create tabs
        this.createTabs();

        // Create return button
        this.createReturnButton();

        // Set up keyboard events
        this.cursors = this.input.keyboard!.createCursorKeys();
        this.setupKeyboardEvents();
    }

    private createBackground(): void {
        const gradient = this.add.graphics();
        gradient.fillGradientStyle(0x000033, 0x000033, 0x000066, 0x000066, 1);
        gradient.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);

        // Add decorative elements
        for (let i = 0; i < 20; i++) {
            const x = Phaser.Math.Between(0, this.cameras.main.width);
            const y = Phaser.Math.Between(0, this.cameras.main.height);
            const star = this.add.circle(x, y, 1, 0xFFFFFF, 0.5);

            this.tweens.add({
                targets: star,
                alpha: 0,
                duration: Phaser.Math.Between(1000, 3000),
                yoyo: true,
                repeat: -1
            });
        }
    }

    private createTitle(): void {
        const titleText = this.add.text(
            this.cameras.main.centerX,
            30,
            'OPTIONS',
            {
                fontSize: '36px',
                fontFamily: 'Arial Black',
                color: '#FFD700',
                stroke: '#000000',
                strokeThickness: 6
            }
        ).setOrigin(0.5);

        this.tweens.add({
            targets: titleText,
            scale: 1.05,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.InOut'
        });
    }

    private createTabs(): void {
        const tabs = [
            { key: 'gameplay', text: 'Gameplay' },
            { key: 'audio', text: 'Audio' },
            { key: 'video', text: 'Video' },
            { key: 'controls', text: 'Controls' }
        ];

        const tabWidth = 150;
        const startX = this.cameras.main.centerX - ((tabs.length * tabWidth) / 2);

        tabs.forEach((tab, index) => {
            const x = startX + (index * tabWidth);
            const tabBackground = this.add.rectangle(x + tabWidth/2, 100, tabWidth - 10, 40, 0x000000, 0.7)
                .setInteractive();

            const tabText = this.add.text(x + tabWidth/2, 100, tab.text, {
                fontSize: '20px',
                color: '#FFFFFF'
            }).setOrigin(0.5);

            // Add hover effects
            tabBackground.on('pointerover', () => {
                tabBackground.setFillStyle(0x333333);
                this.sound.play('menu_hover', { volume: 0.3 });
            });

            tabBackground.on('pointerout', () => {
                tabBackground.setFillStyle(0x000000);
            });

            tabBackground.on('pointerdown', () => {
                this.sound.play('menu_select', { volume: 0.5 });
                this.showTab(tab.key);
            });
        });

        // Show gameplay tab by default
        this.showTab('gameplay');
    }

    private showTab(tabKey: string): void {
        this.currentTab = tabKey;
        this.clearContent();

        switch (tabKey) {
            case 'gameplay':
                this.showGameplayOptions();
                break;
            case 'audio':
                this.showAudioOptions();
                break;
            case 'video':
                this.showVideoOptions();
                break;
            case 'controls':
                this.showControlOptions();
                break;
        }
    }

    private showGameplayOptions(): void {
        const settings = this.saveManager.getSettings();
        const startY = 180;
        const spacing = 60;

        // Difficulty selection
        this.createDifficultySelector(startY);

        // Auto-save toggle
        this.createToggle(
            'Auto-save',
            startY + spacing,
            settings.autoSave || false,
            (value) => this.updateSetting('autoSave', value)
        );

        // Tutorial hints toggle
        this.createToggle(
            'Tutorial Hints',
            startY + spacing * 2,
            settings.tutorialHints || true,
            (value) => this.updateSetting('tutorialHints', value)
        );

        // Screen shake toggle
        this.createToggle(
            'Screen Shake',
            startY + spacing * 3,
            settings.screenShake || true,
            (value) => this.updateSetting('screenShake', value)
        );
    }

    private showAudioOptions(): void {
        const settings = this.saveManager.getSettings();
        const startY = 180;
        const spacing = 80;

        // Master volume
        this.createVolumeSlider(
            'Master Volume',
            startY,
            settings.masterVolume || 1
        );

        // Music volume
        this.createVolumeSlider(
            'Music Volume',
            startY + spacing,
            settings.music || 0.5
        );

        // SFX volume
        this.createVolumeSlider(
            'SFX Volume',
            startY + spacing * 2,
            settings.sfx || 0.7
        );

        // Ambient volume
        this.createVolumeSlider(
            'Ambient Volume',
            startY + spacing * 3,
            settings.ambientVolume || 0.5
        );
    }

    private showVideoOptions(): void {
        const settings = this.saveManager.getSettings();
        const startY = 180;
        const spacing = 60;

        // Fullscreen toggle
        this.createToggle(
            'Fullscreen',
            startY,
            settings.fullscreen || false,
            (value) => {
                if (value) {
                    this.scale.startFullscreen();
                } else {
                    this.scale.stopFullscreen();
                }
                this.updateSetting('fullscreen', value);
            }
        );

        // VSync toggle
        this.createToggle(
            'VSync',
            startY + spacing,
            settings.vsync || true,
            (value) => this.updateSetting('vsync', value)
        );

        // Pixel art mode toggle
        this.createToggle(
            'Pixel Art Mode',
            startY + spacing * 2,
            settings.pixelArt || true,
            (value) => {
                this.updateSetting('pixelArt', value);
                // Would need to reload textures
            }
        );

        // Particle effects quality
        this.createQualitySelector(
            'Particle Effects',
            startY + spacing * 3,
            settings.particleQuality || 'high'
        );
    }

    private showControlOptions(): void {
        const startY = 180;
        const spacing = 50;
        const bindings = [
            { action: 'Move Up', key: 'W / ↑' },
            { action: 'Move Down', key: 'S / ↓' },
            { action: 'Move Left', key: 'A / ←' },
            { action: 'Move Right', key: 'D / →' },
            { action: 'Stealth Mode', key: 'SHIFT' },
            { action: 'Use Power-up', key: 'SPACE' },
            { action: 'Interact', key: 'E' },
            { action: 'Pause', key: 'ESC' }
        ];

        bindings.forEach((binding, index) => {
            const y = startY + (spacing * index);
            
            // Action name
            this.add.text(300, y, binding.action, {
                fontSize: '20px',
                color: '#FFFFFF'
            }).setOrigin(1, 0.5);

            // Key binding
            const keyText = this.add.text(500, y, binding.key, {
                fontSize: '20px',
                color: '#FFD700',
                backgroundColor: '#000000',
                padding: { x: 10, y: 5 }
            }).setOrigin(0, 0.5);

            // Make interactive (for future key rebinding)
            keyText.setInteractive()
                .on('pointerover', () => {
                    keyText.setColor('#FFFFFF');
                })
                .on('pointerout', () => {
                    keyText.setColor('#FFD700');
                });
        });

        // Add note about rebinding (future feature)
        this.add.text(400, startY + spacing * (bindings.length + 1),
            'Key rebinding coming soon!', {
            fontSize: '16px',
            color: '#888888',
            fontStyle: 'italic'
        }).setOrigin(0.5);
    }

    private createDifficultySelector(y: number): void {
        const difficulties = ['Easy', 'Normal', 'Hard'];
        const settings = this.saveManager.getSettings();
        const startX = 300;
        const spacing = 150;

        this.add.text(300, y, 'Difficulty:', {
            fontSize: '24px',
            color: '#FFFFFF'
        }).setOrigin(1, 0.5);

        difficulties.forEach((diff, index) => {
            const x = startX + (spacing * index);
            const isSelected = settings.difficulty === diff.toLowerCase();
            
            const button = this.add.rectangle(x + 70, y, 120, 40, 0x000000, 0.7)
                .setInteractive();
            
            const text = this.add.text(x + 70, y, diff, {
                fontSize: '20px',
                color: isSelected ? '#FFD700' : '#FFFFFF'
            }).setOrigin(0.5);

            if (isSelected) {
                button.setStrokeStyle(2, 0xFFD700);
            }

            button.on('pointerover', () => {
                button.setFillStyle(0x333333);
                this.sound.play('menu_hover', { volume: 0.3 });
            });

            button.on('pointerout', () => {
                button.setFillStyle(0x000000);
            });

            button.on('pointerdown', () => {
                this.sound.play('menu_select', { volume: 0.5 });
                this.updateSetting(this.getSettingKey('difficulty'), diff.toLowerCase());
                this.showTab('gameplay'); // Refresh the tab
            });
        });
    }

    private createVolumeSlider(label: string, y: number, initialValue: number): void {
        const settingKey = this.getSettingKey(label);
        const container = this.add.container(0, 0);
        const width = 300;
        const height = 10;
        const x = 400;

        // Label
        const text = this.add.text(300, y, label, {
            fontSize: '24px',
            color: '#FFFFFF'
        }).setOrigin(1, 0.5);

        // Background bar
        const background = this.add.rectangle(x, y, width, height, 0x666666);

        // Fill bar
        const fill = this.add.rectangle(x - width/2, y, width * initialValue, height, 0xFFD700)
            .setOrigin(0, 0.5);

        // Slider handle
        const handle = this.add.circle(
            x - width/2 + (width * initialValue),
            y,
            15,
            0xFFFFFF
        ).setInteractive();

        this.input.setDraggable(handle);

        handle.on('drag', (pointer: Phaser.Input.Pointer, dragX: number) => {
            const minX = x - width/2;
            const maxX = x + width/2;
            const newX = Phaser.Math.Clamp(dragX, minX, maxX);
            handle.x = newX;

            const value = (newX - minX) / width;
            fill.width = width * value;

            // Update the volume setting
            this.updateVolume(label.toLowerCase().replace(' ', ''), value);
        });

        container.add([text, background, fill, handle]);
        this.sliders[label] = container;
    }

    private createToggle(label: string, y: number, initialValue: boolean, callback: (value: boolean) => void): void {
        const settingKey = this.getSettingKey(label);
        const width = 60;
        const height = 30;
        const x = 400;

        // Label
        this.add.text(300, y, label, {
            fontSize: '24px',
            color: '#FFFFFF'
        }).setOrigin(1, 0.5);

        // Toggle background
        const background = this.add.rectangle(x, y, width, height, 0x666666, 1)
            .setInteractive();

        // Toggle handle
        const handle = this.add.circle(
            initialValue ? x + width/4 : x - width/4,
            y,
            height * 0.8,
            initialValue ? 0xFFD700 : 0xCCCCCC
        );

        background.on('pointerdown', () => {
            const newValue = handle.x < x;
            this.sound.play('menu_select', { volume: 0.3 });

            this.tweens.add({
                targets: handle,
                x: newValue ? x + width/4 : x - width/4,
                duration: 100,
                ease: 'Power1',
                onComplete: () => {
                    handle.setFillStyle(newValue ? 0xFFD700 : 0xCCCCCC);
                    callback(newValue);
                }
            });
        });
    }

    private createQualitySelector(label: string, y: number, initialValue: 'low' | 'medium' | 'high'): void {
        const options = ['low', 'medium', 'high'] as const;
        const startX = 300;
        const spacing = 120;

        this.add.text(300, y, label + ':', {
            fontSize: '24px',
            color: '#FFFFFF'
        }).setOrigin(1, 0.5);

        options.forEach((option, index) => {
            const x = startX + (spacing * index);
            const isSelected = initialValue === option;
            
            const button = this.add.rectangle(x + 70, y, 100, 40, 0x000000, 0.7)
                .setInteractive();
            
            const text = this.add.text(x + 70, y, option.charAt(0).toUpperCase() + option.slice(1), {
                fontSize: '20px',
                color: isSelected ? '#FFD700' : '#FFFFFF'
            }).setOrigin(0.5);

            if (isSelected) {
                button.setStrokeStyle(2, 0xFFD700);
            }

            button.on('pointerover', () => {
                button.setFillStyle(0x333333);
                this.sound.play('menu_hover', { volume: 0.3 });
            });

            button.on('pointerout', () => {
                button.setFillStyle(0x000000);
            });

            button.on('pointerdown', () => {
                this.sound.play('menu_select', { volume: 0.5 });
                this.updateSetting(this.getSettingKey(label), option);
                this.showTab('video'); // Refresh the tab
            });
        });
    }

    private updateSetting<K extends keyof Settings>(key: K, value: Settings[K]): void {
        this.saveManager.updateSettings({ [key]: value });
    }

    private getSettingKey(label: string): keyof Settings {
        const keyMap: { [key: string]: keyof Settings } = {
            'master volume': 'masterVolume',
            'music volume': 'music',
            'sfx volume': 'sfx',
            'ambient volume': 'ambientVolume',
            'particle effects': 'particleQuality',
            'auto-save': 'autoSave',
            'tutorial hints': 'tutorialHints',
            'screen shake': 'screenShake',
            'fullscreen': 'fullscreen',
            'vsync': 'vsync',
            'pixel art mode': 'pixelArt',
            'difficulty': 'difficulty'
        };
        
        const key = label.toLowerCase();
        return keyMap[key] || key as keyof Settings;
    }

    private updateVolume(label: string, value: number): void {
        const key = this.getSettingKey(label);
        
        switch (key) {
            case 'masterVolume':
                this.sound.volume = value;
                break;
            case 'music':
                // Update music volume
                break;
            case 'sfx':
                // Update SFX volume
                break;
            case 'ambientVolume':
                // Update ambient volume
                break;
        }
        
        this.updateSetting(key, value);
    }

    private clearContent(): void {
        const y1 = 150;
        const y2 = this.cameras.main.height - 100;

        this.children.getAll()
            .forEach(obj => {
                const gameObj = obj as any;
                if (gameObj.y !== undefined && gameObj.y >= y1 && gameObj.y <= y2) {
                    obj.destroy();
                }
            });

        // Clear sliders
        Object.values(this.sliders).forEach(slider => slider.destroy());
        this.sliders = {};
    }

    private createReturnButton(): void {
        const button = this.add.rectangle(
            100,
            this.cameras.main.height - 50,
            160,
            40,
            0x000000,
            0.7
        ).setInteractive();

        const buttonText = this.add.text(
            100,
            this.cameras.main.height - 50,
            'Return',
            {
                fontSize: '24px',
                color: '#FFFFFF'
            }
        ).setOrigin(0.5);

        button.on('pointerover', () => {
            button.setFillStyle(0x333333);
            this.sound.play('menu_hover', { volume: 0.3 });
        });

        button.on('pointerout', () => {
            button.setFillStyle(0x000000);
        });

        button.on('pointerdown', () => this.returnToMainMenu());
    }

    private setupKeyboardEvents(): void {
        this.input.keyboard!.on('keydown-ESC', () => this.returnToMainMenu());
    }

    private returnToMainMenu(): void {
        this.sound.play('menu_back', { volume: 0.3 });
        
        this.cameras.main.fade(500, 0, 0, 0, true, (camera: Phaser.Cameras.Scene2D.Camera, progress: number) => {
            if (progress === 1) {
                this.scene.start('MainMenuScene');
            }
        });
    }
}
