export class Entity extends Phaser.Physics.Arcade.Sprite {
    protected health: number = 100;
    protected maxHealth: number = 100;
    protected isInvulnerable: boolean = false;
    protected invulnerabilityDuration: number = 1000;

    constructor(scene: Phaser.Scene, x: number, y: number, texture: string) {
        super(scene, x, y, texture);
        scene.add.existing(this);
        scene.physics.add.existing(this);
    }

    public takeDamage(amount: number): void {
        if (this.isInvulnerable) return;

        this.health = Math.max(0, this.health - amount);
        
        // Flash the sprite when taking damage
        this.scene.tweens.add({
            targets: this,
            alpha: 0.5,
            duration: 100,
            yoyo: true,
            repeat: 2
        });

        // Make invulnerable for a short time
        this.setInvulnerable();
    }

    protected setInvulnerable(): void {
        this.isInvulnerable = true;
        this.scene.time.delayedCall(this.invulnerabilityDuration, () => {
            this.isInvulnerable = false;
        });
    }

    public heal(amount: number): void {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }

    public getHealth(): number {
        return this.health;
    }

    public getMaxHealth(): number {
        return this.maxHealth;
    }

    public isAlive(): boolean {
        return this.health > 0;
    }
}
