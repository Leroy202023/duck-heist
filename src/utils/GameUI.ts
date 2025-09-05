import { Scene } from 'phaser';

export interface ButtonConfig {
    x: number;
    y: number;
    text: string;
    onClick: () => void;
    style?: {
        fontSize?: string;
        fontFamily?: string;
        color?: string;
        backgroundColor?: number;
        padding?: { x: number; y: number };
        align?: string;
    };
    width?: number;
    height?: number;
}

export class GameUI {
    public static createButton(scene: Scene, config: ButtonConfig): Phaser.GameObjects.Container {
        const style = {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#ffffff',
            backgroundColor: 0x000000,
            padding: { x: 20, y: 10 },
            align: 'center',
            ...config.style
        };

        const container = scene.add.container(config.x, config.y);

        // Create button background
        const width = config.width || 200;
        const height = config.height || 50;
        const background = scene.add.rectangle(0, 0, width, height, style.backgroundColor, 0.8)
            .setInteractive();

        // Create button text
        const text = scene.add.text(0, 0, config.text, {
            fontSize: style.fontSize,
            fontFamily: style.fontFamily,
            color: style.color,
            padding: style.padding,
            align: style.align as string
        }).setOrigin(0.5);

        // Add hover effects
        background.on('pointerover', () => {
            background.setFillStyle(style.backgroundColor, 0.9);
            scene.tweens.add({
                targets: container,
                scaleX: 1.05,
                scaleY: 1.05,
                duration: 100
            });
        });

        background.on('pointerout', () => {
            background.setFillStyle(style.backgroundColor, 0.8);
            scene.tweens.add({
                targets: container,
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
        });

        background.on('pointerdown', () => {
            scene.sound.play('button_click', { volume: 0.3 });
            scene.tweens.add({
                targets: container,
                scaleX: 0.95,
                scaleY: 0.95,
                duration: 50,
                yoyo: true,
                onComplete: () => config.onClick()
            });
        });

        container.add([background, text]);
        return container;
    }

    public static createProgressBar(
        scene: Scene,
        x: number,
        y: number,
        width: number,
        height: number,
        fillColor: number = 0x00ff00,
        borderThickness: number = 2
    ): {
        container: Phaser.GameObjects.Container;
        updateProgress: (progress: number) => void;
    } {
        const container = scene.add.container(x, y);

        // Create border
        const border = scene.add.rectangle(0, 0, width + borderThickness * 2, height + borderThickness * 2, 0xffffff)
            .setOrigin(0.5);

        // Create background
        const background = scene.add.rectangle(0, 0, width, height, 0x000000)
            .setOrigin(0.5);

        // Create fill
        const fill = scene.add.rectangle(
            -width/2, 0,
            0,
            height,
            fillColor
        ).setOrigin(0, 0.5);

        container.add([border, background, fill]);

        const updateProgress = (progress: number) => {
            progress = Phaser.Math.Clamp(progress, 0, 1);
            fill.width = width * progress;
        };

        return { container, updateProgress };
    }

    public static createPopupText(
        scene: Scene,
        x: number,
        y: number,
        text: string,
        style: Partial<Phaser.Types.GameObjects.Text.TextStyle> = {}
    ): void {
        const defaultStyle = {
            fontSize: '24px',
            fontFamily: 'Arial',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
            ...style
        };

        const popup = scene.add.text(x, y, text, defaultStyle)
            .setOrigin(0.5)
            .setAlpha(0);

        scene.tweens.add({
            targets: popup,
            y: y - 50,
            alpha: 1,
            duration: 500,
            ease: 'Cubic.out',
            onComplete: () => {
                scene.tweens.add({
                    targets: popup,
                    alpha: 0,
                    y: y - 100,
                    duration: 500,
                    delay: 1000,
                    ease: 'Cubic.in',
                    onComplete: () => popup.destroy()
                });
            }
        });
    }

    public static createTooltip(
        scene: Scene,
        text: string,
        target: Phaser.GameObjects.GameObject,
        config: {
            offsetX?: number;
            offsetY?: number;
            style?: Partial<Phaser.Types.GameObjects.Text.TextStyle>;
            backgroundColor?: number;
            padding?: { x: number; y: number };
        } = {}
    ): Phaser.GameObjects.Container {
        const {
            offsetX = 0,
            offsetY = -40,
            backgroundColor = 0x000000,
            padding = { x: 10, y: 5 }
        } = config;

        const style = {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#ffffff',
            align: 'center',
            ...config.style
        };

        const container = scene.add.container(0, 0);
        container.setAlpha(0);

        // Create tooltip text
        const tooltipText = scene.add.text(0, 0, text, style)
            .setOrigin(0.5);

        // Create background
        const background = scene.add.rectangle(
            0,
            0,
            tooltipText.width + padding.x * 2,
            tooltipText.height + padding.y * 2,
            backgroundColor,
            0.8
        ).setOrigin(0.5);

        container.add([background, tooltipText]);

        // Add hover events to target
        target.setInteractive();

        target.on('pointerover', () => {
            container.setPosition(
                (target as any).x + offsetX,
                (target as any).y + offsetY
            );
            scene.tweens.add({
                targets: container,
                alpha: 1,
                y: container.y - 10,
                duration: 200
            });
        });

        target.on('pointerout', () => {
            scene.tweens.add({
                targets: container,
                alpha: 0,
                y: container.y + 10,
                duration: 200
            });
        });

        return container;
    }

    public static createPanel(
        scene: Scene,
        x: number,
        y: number,
        width: number,
        height: number,
        config: {
            backgroundColor?: number;
            alpha?: number;
            borderColor?: number;
            borderThickness?: number;
            cornerRadius?: number;
            shadowColor?: number;
            shadowBlur?: number;
            shadowOffsetX?: number;
            shadowOffsetY?: number;
        } = {}
    ): Phaser.GameObjects.Container {
        const {
            backgroundColor = 0x000000,
            alpha = 0.8,
            borderColor = 0xffffff,
            borderThickness = 2,
            cornerRadius = 8,
            shadowColor = 0x000000,
            shadowBlur = 6,
            shadowOffsetX = 3,
            shadowOffsetY = 3
        } = config;

        const container = scene.add.container(x, y);

        // Create shadow
        if (shadowBlur > 0) {
            const shadow = scene.add.rectangle(
                shadowOffsetX,
                shadowOffsetY,
                width,
                height,
                shadowColor,
                0.5
            );
            shadow.setOrigin(0.5);
            shadow.setBlendMode(Phaser.BlendModes.MULTIPLY);
            container.add(shadow);
        }

        // Create background
        const background = scene.add.rectangle(0, 0, width, height, backgroundColor, alpha);
        background.setOrigin(0.5);

        if (cornerRadius > 0) {
            background.setStrokeStyle(borderThickness, borderColor);
        }

        container.add(background);

        return container;
    }
}
