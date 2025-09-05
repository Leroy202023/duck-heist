import { Scene } from 'phaser';
import { PowerUpType } from '../../entities/PowerUp';
import { ItemRarity } from '../../entities/Item';

export interface HUDConfig {
    showHealth?: boolean;
    showPowerUps?: boolean;
    showItems?: boolean;
    showObjectives?: boolean;
}

export class HUD {
    private scene: Scene;
    private config: HUDConfig;
    private healthText?: Phaser.GameObjects.Text;
    private powerUpIcons: Map<PowerUpType, Phaser.GameObjects.Image> = new Map();
    private itemIcons: Phaser.GameObjects.Image[] = [];
    private objectivesText?: Phaser.GameObjects.Text;

    constructor(scene: Scene, config: HUDConfig = {}) {
        this.scene = scene;
        this.config = config;
        this.createHUD();
    }

    private createHUD(): void {
        const { width } = this.scene.cameras.main;
        let y = 16;

        if (this.config.showHealth) {
            this.healthText = this.scene.add.text(16, y, 'Health: 100', {
                fontSize: '18px',
                color: '#ff4444',
                fontStyle: 'bold',
                stroke: '#000',
                strokeThickness: 2
            }).setScrollFactor(0);
            y += 32;
        }

        if (this.config.showPowerUps) {
            // Reserve space for power-up icons
            let x = 16;
            Object.values(PowerUpType).forEach((type, i) => {
                const icon = this.scene.add.image(x, y, `icon_powerup_${type}`)
                    .setScale(0.7)
                    .setAlpha(0.5)
                    .setScrollFactor(0);
                this.powerUpIcons.set(type as PowerUpType, icon);
                x += 48;
            });
            y += 48;
        }

        if (this.config.showItems) {
            // Reserve space for item icons
            let x = 16;
            for (let i = 0; i < 5; i++) {
                const icon = this.scene.add.image(x, y, 'icon_item_placeholder')
                    .setScale(0.6)
                    .setAlpha(0.3)
                    .setScrollFactor(0);
                this.itemIcons.push(icon);
                x += 40;
            }
            y += 40;
        }

        if (this.config.showObjectives) {
            this.objectivesText = this.scene.add.text(width / 2, 16, 'Objective: ', {
                fontSize: '16px',
                color: '#ffff00',
                fontStyle: 'bold',
                stroke: '#000',
                strokeThickness: 2
            }).setOrigin(0.5, 0).setScrollFactor(0);
        }
    }

    public updateHealth(health: number): void {
        if (this.healthText) {
            this.healthText.setText(`Health: ${health}`);
        }
    }

    public updatePowerUp(type: PowerUpType, active: boolean, cooldownProgress: number): void {
        const icon = this.powerUpIcons.get(type);
        if (icon) {
            icon.setAlpha(active ? 1 : 0.5);
            icon.setTint(active ? 0x00ff00 : 0xffffff);
            icon.setScale(0.7 + 0.3 * cooldownProgress);
        }
    }

    public updateItems(items: { name: string; rarity: ItemRarity }[]): void {
        for (let i = 0; i < this.itemIcons.length; i++) {
            const icon = this.itemIcons[i];
            if (items[i]) {
                icon.setTexture(`icon_item_${items[i].name.toLowerCase().replace(/\s+/g, '_')}`);
                icon.setAlpha(1);
                icon.setTint(this.getRarityColor(items[i].rarity));
            } else {
                icon.setTexture('icon_item_placeholder');
                icon.setAlpha(0.3);
                icon.clearTint();
            }
        }
    }

    public updateObjective(objective: string): void {
        if (this.objectivesText) {
            this.objectivesText.setText(`Objective: ${objective}`);
        }
    }

    private getRarityColor(rarity: ItemRarity): number {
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

    public destroy(): void {
        this.healthText?.destroy();
        this.powerUpIcons.forEach(icon => icon.destroy());
        this.itemIcons.forEach(icon => icon.destroy());
        this.objectivesText?.destroy();
    }
}
