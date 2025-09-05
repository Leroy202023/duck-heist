import { Scene } from 'phaser';

export class ParticleManager {
    private scene: Scene;
    private particles: Map<string, Phaser.GameObjects.Particles.ParticleEmitter>;

    constructor(scene: Scene) {
        this.scene = scene;
        this.particles = new Map();
    }

    public createDustEffect(x: number, y: number): void {
        const particles = this.scene.add.particles(0, 0, 'pixel', {
            speed: { min: 50, max: 100 },
            angle: { min: 0, max: 360 },
            scale: { start: 1, end: 0 },
            alpha: { start: 0.5, end: 0 },
            lifespan: 500,
            gravityY: 0,
            quantity: 10,
            frequency: -1
        });

        particles.emitParticleAt(x, y);
        this.scene.time.delayedCall(500, () => particles.destroy());
    }

    public createFootstepEffect(x: number, y: number): void {
        const particles = this.scene.add.particles(0, 0, 'pixel', {
            speed: { min: 20, max: 40 },
            angle: { min: 230, max: 310 },
            scale: { start: 1, end: 0 },
            alpha: { start: 0.3, end: 0 },
            lifespan: 300,
            gravityY: 50,
            quantity: 5,
            frequency: -1
        });

        particles.emitParticleAt(x, y);
        this.scene.time.delayedCall(300, () => particles.destroy());
    }

    public createCollectEffect(x: number, y: number): void {
        const particles = this.scene.add.particles(0, 0, 'star', {
            speed: { min: 100, max: 200 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.5, end: 0 },
            alpha: { start: 1, end: 0 },
            blendMode: 'ADD',
            lifespan: 1000,
            gravityY: 100,
            quantity: 10,
            frequency: -1
        });

        particles.emitParticleAt(x, y);
        this.scene.time.delayedCall(1000, () => particles.destroy());
    }

    public createAlertEffect(x: number, y: number): void {
        const particles = this.scene.add.particles(0, 0, 'pixel', {
            speed: { min: 50, max: 150 },
            angle: { min: 60, max: 120 },
            scale: { start: 2, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: 0xff0000,
            lifespan: 800,
            gravityY: -50,
            quantity: 20,
            frequency: -1
        });

        particles.emitParticleAt(x, y);
        this.scene.time.delayedCall(800, () => particles.destroy());
    }

    public createSparkleEffect(x: number, y: number, color: number = 0xffff00): Phaser.GameObjects.Particles.ParticleEmitter {
        const particles = this.scene.add.particles(0, 0, 'star', {
            speed: { min: 30, max: 60 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.3, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: color,
            blendMode: 'ADD',
            lifespan: 1500,
            gravityY: 0,
            quantity: 1,
            frequency: 100,
            emitting: true
        });

        particles.setPosition(x, y);
        return particles;
    }

    public createPowerUpEffect(x: number, y: number, color: number): Phaser.GameObjects.Particles.ParticleEmitter[] {
        // Inner glow
        const innerParticles = this.scene.add.particles(0, 0, 'pixel', {
            speed: { min: 20, max: 40 },
            angle: { min: 0, max: 360 },
            scale: { start: 1.5, end: 0 },
            alpha: { start: 0.6, end: 0 },
            tint: color,
            blendMode: 'ADD',
            lifespan: 1000,
            gravityY: 0,
            quantity: 1,
            frequency: 50,
            emitting: true
        });

        // Outer particles
        const outerParticles = this.scene.add.particles(0, 0, 'star', {
            speed: { min: 50, max: 100 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.4, end: 0 },
            alpha: { start: 1, end: 0 },
            tint: color,
            blendMode: 'ADD',
            lifespan: 2000,
            gravityY: -20,
            quantity: 1,
            frequency: 500,
            emitting: true
        });

        innerParticles.setPosition(x, y);
        outerParticles.setPosition(x, y);

        return [innerParticles, outerParticles];
    }

    public createShockwaveEffect(x: number, y: number): void {
        const circle = this.scene.add.circle(x, y, 0, 0xffffff, 0.5);
        
        this.scene.tweens.add({
            targets: circle,
            radius: 100,
            alpha: 0,
            duration: 500,
            ease: 'Cubic.out',
            onComplete: () => circle.destroy()
        });
    }

    public createEffect(config: {
        x: number;
        y: number;
        key: string;
        lifespan?: number;
        quantity?: number;
        scale?: { start?: number; end?: number };
        speed?: { min?: number; max?: number };
        tint?: number | number[];
    }): void {
        const particles = this.scene.add.particles(0, 0, config.key, {
            x: config.x,
            y: config.y,
            lifespan: config.lifespan || 1000,
            quantity: config.quantity || 10,
            scale: config.scale ? {
                start: config.scale.start || 1,
                end: config.scale.end || 0
            } : undefined,
            speed: config.speed ? {
                min: config.speed.min || -100,
                max: config.speed.max || 100
            } : undefined,
            tint: config.tint
        });

        // Auto-cleanup
        this.scene.time.delayedCall(config.lifespan || 1000, () => {
            particles.destroy();
        });
    }

    public stopEffect(particleEmitter: Phaser.GameObjects.Particles.ParticleEmitter): void {
        if (particleEmitter) {
            particleEmitter.destroy();
        }
    }

    public destroy(): void {
        this.particles.forEach(particles => particles.destroy());
        this.particles.clear();
    }
}
