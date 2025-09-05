import { GameScene } from '../types/GameScene';

export enum PowerUpType {
    SPEED_QUACK = 'speed_quack',
    STEALTH_FEATHERS = 'stealth_feathers',
    SNOOZE_BOMB = 'snooze_bomb',
    LOCK_MASTERY = 'lock_mastery',
    STEALTH = 'stealth'
}

export interface PowerUpConfig {
    duration: number;
    cooldown: number;
    sprite: string;
    effectRadius?: number;
}

export class PowerUp extends Phaser.GameObjects.Sprite {
    protected powerUpType: PowerUpType;
    protected config: PowerUpConfig;
    protected isActive: boolean = false;
    protected cooldownTimer: number = 0;
    protected durationTimer: number = 0;
    public scene: GameScene;

    private particleEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;

    constructor(scene: GameScene, x: number, y: number, type: PowerUpType, config: PowerUpConfig) {
        super(scene, x, y, config.sprite);
        this.scene = scene;
        this.powerUpType = type;
        this.config = config;

        this.scene.add.existing(this);
        this.scene.physics.add.existing(this as any);

        // Set up physics body
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setCollideWorldBounds(true);

        // Setup particles
        this.setupParticles();
        // Setup floating animation
        this.setupFloatingAnimation();
    }

    private setupParticles(): void {
        // Create particle emitter
        this.particleEmitter = this.scene.add.particles(this.x, this.y, `powerup_particle_${this.powerUpType}`, {
            speed: { min: 10, max: 30 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.4, end: 0 },
            lifespan: 1000,
            quantity: 1,
            frequency: 100,
            alpha: { start: 0.6, end: 0 },
            follow: this,
            emitting: true
        });
    }

    private setupFloatingAnimation(): void {
        // Add a gentle floating animation
        this.scene.tweens.add({
            targets: this,
            y: this.y - 10,
            duration: 1500,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });

        // Add slow rotation
        this.scene.tweens.add({
            targets: this,
            angle: 360,
            duration: 4000,
            ease: 'Linear',
            repeat: -1
        });
    }

    public activate(): boolean {
        if (this.isActive || this.cooldownTimer > 0) {
            return false;
        }

        this.isActive = true;
        this.durationTimer = this.config.duration;
        this.onActivate();
        return true;
    }

    public deactivate(): void {
        if (!this.isActive) return;
        
        this.isActive = false;
        this.cooldownTimer = this.config.cooldown;
        this.onDeactivate();
    }

    protected onActivate(): void {
        // Play activation effect
        this.scene.tweens.add({
            targets: this,
            scale: this.scale * 1.5,
            alpha: 0,
            duration: 300,
            ease: 'Quad.easeOut',
            onComplete: () => {
                // Clean up
                if (this.particleEmitter) {
                    this.particleEmitter.emitting = false;
                }
            }
        });

        // Create burst effect
        this.scene.add.particles(this.x, this.y, `powerup_particle_${this.powerUpType}`, {
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.6, end: 0 },
            lifespan: 500,
            quantity: 20,
            emitting: false
        }).explode(20);

        // Let subclasses handle specific effects
    }

    protected onDeactivate(): void {
        // Show deactivation effect
        this.scene.tweens.add({
            targets: this,
            alpha: 1,
            scale: this.scale,
            duration: 200,
            ease: 'Quad.easeIn'
        });

        // Let subclasses handle specific effects
    }

    public update(time: number, delta: number): void {
        if (this.isActive) {
            this.durationTimer -= delta;
            if (this.durationTimer <= 0) {
                this.deactivate();
            }
        } else if (this.cooldownTimer > 0) {
            this.cooldownTimer -= delta;
        }
    }

    public isReady(): boolean {
        return !this.isActive && this.cooldownTimer <= 0;
    }

    public getCooldownProgress(): number {
        if (this.cooldownTimer <= 0) return 1;
        return 1 - (this.cooldownTimer / this.config.cooldown);
    }

    public getDurationProgress(): number {
        if (!this.isActive) return 0;
        return this.durationTimer / this.config.duration;
    }

    public getType(): PowerUpType {
        return this.powerUpType;
    }
}
