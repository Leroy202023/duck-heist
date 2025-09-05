import { Scene } from 'phaser';
import { Item, ItemProperties, ItemRarity } from '../entities/Item';

export interface ItemSpawnConfig {
    position: {
        x: number;
        y: number;
    };
    item: ItemProperties;
}

export class ItemManager {
    private scene: Scene;
    private items: Map<string, Item> = new Map();
    private collectibles: Set<string> = new Set();
    private spawnPoints: ItemSpawnConfig[] = [];
    
    constructor(scene: Scene) {
        this.scene = scene;
        
        // Listen for item collection events
        this.scene.events.on('itemCollected', this.handleItemCollection, this);
    }
    
    public addSpawnPoint(config: ItemSpawnConfig): void {
        this.spawnPoints.push(config);
    }
    
    public addSpawnPoints(configs: ItemSpawnConfig[]): void {
        this.spawnPoints.push(...configs);
    }
    
    public spawnItems(): void {
        this.spawnPoints.forEach(config => {
            const item = this.createItem(config);
            if (item) {
                this.items.set(item.name, item);
                if (config.item.rarity !== ItemRarity.COMMON) {
                    this.collectibles.add(item.name);
                }
            }
        });
    }
    
    private createItem(config: ItemSpawnConfig): Item | null {
        try {
            const texture = this.getTextureForItem(config.item);
            return new Item(
                this.scene,
                config.position.x,
                config.position.y,
                texture,
                config.item
            );
        } catch (error) {
            console.error(`Failed to create item:`, error);
            return null;
        }
    }
    
    private getTextureForItem(itemProperties: ItemProperties): string {
        // This should be implemented based on your asset naming convention
        return `item_${itemProperties.name.toLowerCase().replace(/\s+/g, '_')}`;
    }
    
    private handleItemCollection(data: { item: Item; properties: ItemProperties }): void {
        const { item, properties } = data;
        
        // Remove from tracking
        this.items.delete(item.name);
        this.collectibles.delete(item.name);
        
        // Update player inventory/score
        this.scene.events.emit('updateInventory', properties);
        
        // Play collection sound based on rarity
        this.playCollectionSound(properties.rarity);
        
        // Show collection effect
        this.showCollectionEffect(item.x, item.y, properties.rarity);
        
        // Check if all collectibles are gathered
        if (this.collectibles.size === 0) {
            this.scene.events.emit('allItemsCollected');
        }
    }
    
    private playCollectionSound(rarity: ItemRarity): void {
        let soundKey: string;
        
        switch (rarity) {
            case ItemRarity.LEGENDARY:
                soundKey = 'collect_legendary';
                break;
            case ItemRarity.EPIC:
                soundKey = 'collect_epic';
                break;
            case ItemRarity.RARE:
                soundKey = 'collect_rare';
                break;
            case ItemRarity.UNCOMMON:
                soundKey = 'collect_uncommon';
                break;
            default:
                soundKey = 'collect_common';
        }
        
        this.scene.sound.play(soundKey, {
            volume: 0.5
        });
    }
    
    private showCollectionEffect(x: number, y: number, rarity: ItemRarity): void {
        // Create particle effect
        const particles = this.scene.add.particles(0, 0, 'particle', {
            x: x,
            y: y,
            speed: { min: 50, max: 100 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.5, end: 0 },
            alpha: { start: 1, end: 0 },
            lifespan: 800,
            quantity: 10,
            tint: this.getParticleColorForRarity(rarity)
        });
        
        // Auto-destroy after animation
        this.scene.time.delayedCall(1000, () => {
            particles.destroy();
        });
    }
    
    private getParticleColorForRarity(rarity: ItemRarity): number {
        switch (rarity) {
            case ItemRarity.LEGENDARY:
                return 0xffd700;
            case ItemRarity.EPIC:
                return 0x9400d3;
            case ItemRarity.RARE:
                return 0x0000ff;
            case ItemRarity.UNCOMMON:
                return 0x00ff00;
            default:
                return 0xffffff;
        }
    }
    
    public getRemainingCollectibles(): number {
        return this.collectibles.size;
    }
    
    public getCollectibleLocations(): { x: number; y: number }[] {
        const locations: { x: number; y: number }[] = [];
        this.items.forEach(item => {
            if (this.collectibles.has(item.name)) {
                locations.push({ x: item.x, y: item.y });
            }
        });
        return locations;
    }
    
    public highlightNearbyItems(x: number, y: number, radius: number): void {
        this.items.forEach(item => {
            const distance = Phaser.Math.Distance.Between(x, y, item.x, item.y);
            if (distance <= radius && item.isCollectable()) {
                // Add highlight or indicator effect
                const circle = this.scene.add.circle(item.x, item.y, radius, 0xffffff, 0.2);
                this.scene.tweens.add({
                    targets: circle,
                    alpha: 0,
                    scale: 0.5,
                    duration: 1000,
                    onComplete: () => circle.destroy()
                });
            }
        });
    }
    
    public cleanup(): void {
        this.scene.events.off('itemCollected', this.handleItemCollection, this);
        this.items.forEach(item => item.destroy());
        this.items.clear();
        this.collectibles.clear();
        this.spawnPoints = [];
    }
}
