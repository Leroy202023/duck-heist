import { Scene } from 'phaser';

export enum ItemRarity {
    COMMON = 'common',
    UNCOMMON = 'uncommon',
    RARE = 'rare',
    EPIC = 'epic',
    LEGENDARY = 'legendary'
}

export interface ItemProperties {
    name: string;
    description: string;
    value: number;
    rarity: ItemRarity;
    effects?: {
        type: string;
        value: number;
    }[];
}

export class Item extends Phaser.GameObjects.Sprite {
    private properties: ItemProperties;
    private isCollected: boolean = false;
    private glowEffect?: Phaser.GameObjects.Sprite;
    private floatTween?: Phaser.Tweens.Tween;
    private rotationTween?: Phaser.Tweens.Tween;
    
    constructor(scene: Scene, x: number, y: number, texture: string, properties: ItemProperties) {
        super(scene, x, y, texture);
        
        this.properties = properties;
        
        // Add to scene and enable physics
        scene.add.existing(this);
        scene.physics.world.enable(this);
        
        // Set up physics body
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setSize(16, 16);
        body.setOffset(8, 8);
        body.setImmovable(true);
        
        // Add visual effects based on rarity
        this.setupVisualEffects();
        
        // Setup interactive properties
        this.setInteractive();
        this.setupInteractions();
    }
    
    private setupVisualEffects(): void {
        // Add glow effect based on rarity
        const glowColor = this.getGlowColorForRarity();
        this.createGlowEffect(glowColor);
        
        // Add floating animation
        this.createFloatingEffect();
        
        // Add slow rotation if item is rare or better
        if (this.properties.rarity !== ItemRarity.COMMON) {
            this.createRotationEffect();
        }
    }
    
    private getGlowColorForRarity(): number {
        switch (this.properties.rarity) {
            case ItemRarity.LEGENDARY:
                return 0xffd700; // Gold
            case ItemRarity.EPIC:
                return 0x9400d3; // Purple
            case ItemRarity.RARE:
                return 0x0000ff; // Blue
            case ItemRarity.UNCOMMON:
                return 0x00ff00; // Green
            default:
                return 0xffffff; // White
        }
    }
    
    private createGlowEffect(color: number): void {
        // Create a circular glow
        const graphics = this.scene.add.graphics();
        graphics.lineStyle(2, color, 0.5);
        graphics.fillStyle(color, 0.2);
        graphics.strokeCircle(16, 16, 20);
        graphics.fillCircle(16, 16, 20);
        
        // Generate texture
        const textureName = `glow_${this.properties.rarity}`;
        graphics.generateTexture(textureName, 32, 32);
        graphics.destroy();
        
        // Add glow sprite
        this.glowEffect = this.scene.add.sprite(this.x, this.y, textureName);
        this.glowEffect.setDepth(this.depth - 1);
        
        // Pulse animation
        this.scene.tweens.add({
            targets: this.glowEffect,
            alpha: { from: 0.7, to: 0.3 },
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    private createFloatingEffect(): void {
        this.floatTween = this.scene.tweens.add({
            targets: this,
            y: this.y - 5,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }
    
    private createRotationEffect(): void {
        this.rotationTween = this.scene.tweens.add({
            targets: this,
            angle: 360,
            duration: 8000,
            repeat: -1,
            ease: 'Linear'
        });
    }
    
    private setupInteractions(): void {
        this.on('pointerover', () => {
            if (!this.isCollected) {
                this.showTooltip();
            }
        });
        
        this.on('pointerout', () => {
            this.hideTooltip();
        });
        
        this.on('pointerdown', () => {
            if (!this.isCollected) {
                this.collect();
            }
        });
    }
    
    private showTooltip(): void {
        // Create tooltip container
        const tooltipWidth = 200;
        const tooltipHeight = 100;
        const padding = 10;
        
        const graphics = this.scene.add.graphics();
        graphics.fillStyle(0x000000, 0.8);
        graphics.fillRoundedRect(0, 0, tooltipWidth, tooltipHeight, 8);
        
        // Add item name with rarity color
        const nameText = this.scene.add.text(padding, padding, this.properties.name, {
            fontSize: '16px',
            color: this.getRarityColor(),
            fontStyle: 'bold'
        });
        
        // Add description
        const descText = this.scene.add.text(padding, padding + 25, this.properties.description, {
            fontSize: '12px',
            color: '#ffffff',
            wordWrap: { width: tooltipWidth - (padding * 2) }
        });
        
        // Add value
        const valueText = this.scene.add.text(padding, tooltipHeight - 25, `Value: ${this.properties.value}`, {
            fontSize: '12px',
            color: '#ffff00'
        });
        
        // Position tooltip above item
        const tooltipX = this.x - (tooltipWidth / 2);
        const tooltipY = this.y - tooltipHeight - 20;
        
        const container = this.scene.add.container(tooltipX, tooltipY, [graphics, nameText, descText, valueText]);
        container.setDepth(1000);
        
        this.setData('tooltip', container);
    }
    
    private hideTooltip(): void {
        const tooltip = this.getData('tooltip') as Phaser.GameObjects.Container;
        if (tooltip) {
            tooltip.destroy();
            this.setData('tooltip', null);
        }
    }
    
    private getRarityColor(): string {
        switch (this.properties.rarity) {
            case ItemRarity.LEGENDARY:
                return '#ffd700';
            case ItemRarity.EPIC:
                return '#9400d3';
            case ItemRarity.RARE:
                return '#0000ff';
            case ItemRarity.UNCOMMON:
                return '#00ff00';
            default:
                return '#ffffff';
        }
    }
    
    public collect(): void {
        if (this.isCollected) return;
        
        this.isCollected = true;
        
        // Play collection animation
        this.scene.tweens.add({
            targets: [this, this.glowEffect],
            scale: 0,
            alpha: 0,
            duration: 300,
            ease: 'Back.easeIn',
            onComplete: () => {
                // Emit collection event
                this.scene.events.emit('itemCollected', {
                    item: this,
                    properties: this.properties
                });
                
                // Clean up
                this.destroy();
            }
        });
        
        // Stop movement tweens
        this.floatTween?.stop();
        this.rotationTween?.stop();
    }
    
    public getProperties(): ItemProperties {
        return this.properties;
    }
    
    public isCollectable(): boolean {
        return !this.isCollected;
    }
    
    destroy(fromScene?: boolean): void {
        this.hideTooltip();
        this.glowEffect?.destroy();
        super.destroy(fromScene);
    }
    
    update(): void {
        // Update glow position if it exists
        if (this.glowEffect) {
            this.glowEffect.setPosition(this.x, this.y);
        }
    }
}
