import { Entity } from './Entity';

export enum ItemRarity {
    COMMON = 'common',
    UNCOMMON = 'uncommon',
    RARE = 'rare',
    LEGENDARY = 'legendary'
}

export interface ItemProperties {
    name: string;
    value: number;
    rarity: ItemRarity;
    description: string;
}

export class Collectible extends Entity {
    private properties: ItemProperties;
    private isCollected: boolean = false;
    private floatTween?: Phaser.Tweens.Tween;
    private glowEffect?: Phaser.GameObjects.Sprite;

    constructor(scene: Phaser.Scene, x: number, y: number, texture: string, properties: ItemProperties) {
        super(scene, x, y, texture);
        this.properties = properties;

        // Set up physics
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setImmovable(true);
        body.setAllowGravity(false);

        // Add floating animation
        this.startFloating();

        // Add glow effect based on rarity
        this.addGlowEffect();
    }

    private startFloating(): void {
        this.floatTween = this.scene.add.tween({
            targets: this,
            y: this.y - 5,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    private addGlowEffect(): void {
        const glowColor = this.getRarityColor();
        
        // Create a glow sprite
        this.glowEffect = this.scene.add.sprite(this.x, this.y, 'glow');
        this.glowEffect.setTint(glowColor);
        this.glowEffect.setAlpha(0.5);
        this.glowEffect.setScale(1.5);
        this.glowEffect.setDepth(this.depth - 1);

        // Add pulsing animation
        this.scene.tweens.add({
            targets: this.glowEffect,
            alpha: 0.2,
            scale: 1.7,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    private getRarityColor(): number {
        switch (this.properties.rarity) {
            case ItemRarity.LEGENDARY:
                return 0xffd700; // Gold
            case ItemRarity.RARE:
                return 0x8a2be2; // Purple
            case ItemRarity.UNCOMMON:
                return 0x32cd32; // Green
            default:
                return 0xffffff; // White
        }
    }

    public collect(): void {
        if (this.isCollected) return;
        
        this.isCollected = true;
        
        // Play collection animation
        this.scene.tweens.add({
            targets: [this, this.glowEffect],
            scaleX: 0,
            scaleY: 0,
            alpha: 0,
            duration: 300,
            ease: 'Back.easeIn',
            onComplete: () => {
                this.destroy();
                if (this.glowEffect) {
                    this.glowEffect.destroy();
                }
            }
        });

        // Stop floating animation
        if (this.floatTween) {
            this.floatTween.stop();
        }

        // Emit particles
        this.emitCollectionParticles();
    }

    private emitCollectionParticles(): void {
        const emitter = this.scene.add.particles(this.x, this.y, 'sparkle', {
            speed: { min: 50, max: 100 },
            gravityY: 200,
            scale: { start: 0.4, end: 0 },
            lifespan: 500,
            quantity: 20,
            blendMode: 'ADD',
            emitting: false
        });

        emitter.explode(20);

        // Clean up particles after animation
        this.scene.time.delayedCall(500, () => {
            emitter.destroy();
        });
    }

    public getProperties(): ItemProperties {
        return this.properties;
    }

    public getValue(): number {
        return this.properties.value;
    }

    public getName(): string {
        return this.properties.name;
    }

    public getDescription(): string {
        return this.properties.description;
    }

    public getRarity(): ItemRarity {
        return this.properties.rarity;
    }

    public getDifficulty(): number {
        // Convert rarity to difficulty level
        switch (this.properties.rarity) {
            case ItemRarity.LEGENDARY:
                return 4;
            case ItemRarity.RARE:
                return 3;
            case ItemRarity.UNCOMMON:
                return 2;
            default:
                return 1;
        }
    }
}
