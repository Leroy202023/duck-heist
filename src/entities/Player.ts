import { gameConfig } from '../core/config';
import { Entity } from './Entity';
import { PlayerState, PlayerStateType } from '../types/PlayerState';
import { GameScene } from '../types/GameScene';

export class Player extends Entity {
    public scene: GameScene;
    private isStealthMode: boolean = false;
    private currentSpeed: number;
    private isDashing: boolean = false;
    private dashCooldown: boolean = false;
    private dashDuration: number = 200;
    private dashCooldownTime: number = 1000;
    private baseSpeed: number;
    private currentState: PlayerStateType = PlayerState.NORMAL;
    private stamina: number = 100;
    private maxStamina: number = 100;
    private staminaRegenRate: number = 10; // per second
    private noiseRadius: number = 0;
    private oxygen: number = 100;
    private maxOxygen: number = 100;
    private oxygenDrainRate: number = 15; // per second while diving

    // Add health getter for HUD
    public getHealth(): number {
        // If health is defined in Entity, use super['health']
        // Otherwise, default to 100
        // @ts-ignore
        return typeof this.health === 'number' ? this.health : 100;
    }

    constructor(scene: GameScene, x: number, y: number) {
        super(scene, x, y, 'duck');

        this.scene = scene;

        // Add sprite to scene and enable physics
        scene.add.existing(this as any);
        scene.physics.add.existing(this as any);

        // Set up physics body
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setCollideWorldBounds(true);
        body.setSize(24, 24); // Adjust hitbox size
        body.setOffset(4, 8); // Adjust hitbox position

        // Initialize properties
        this.baseSpeed = gameConfig.player.speed;
        this.currentSpeed = this.baseSpeed;

        // Set up animations
        this.createAnimations();
    }

    private createAnimations(): void {
        const createAnim = (key: string, frames: number[], frameRate: number = 10) => {
            // Since we only have one frame, create simple animations
            this.scene.anims.create({
                key,
                frames: [{ key: 'duck', frame: 0 }],
                frameRate,
                repeat: -1
            });
        };

        // Ground animations - all use the same single frame
        createAnim('idle_down', [0]);
        createAnim('idle_up', [0]);
        createAnim('walk_down', [0]);
        createAnim('walk_up', [0]);
        createAnim('stealth_down', [0]);
        createAnim('stealth_up', [0]);

        // Swimming animations - all use the same single frame
        createAnim('swim_idle', [0]);
        createAnim('swim', [0], 8);
        createAnim('dive', [0], 8);

        // Start with idle animation
        this.play('idle_down');
    }

    public update(movement: { x: number; y: number }, isStealthPressed: boolean): void {
        const body = this.body as Phaser.Physics.Arcade.Body;
        const isSwimming = this.currentState === PlayerState.SWIMMING;
        const isDiving = this.currentState === PlayerState.DIVING;

        // Handle stealth mode (only on ground)
        if (!isSwimming && !isDiving) {
            this.isStealthMode = isStealthPressed;
        }
        
        // Update noise radius based on movement and state
        if (movement.x === 0 && movement.y === 0) {
            this.noiseRadius = 0;
        } else if (this.isDashing) {
            this.noiseRadius = gameConfig.player.noiseRadius.sprinting;
        } else if (this.isStealthMode) {
            this.noiseRadius = gameConfig.player.noiseRadius.sneaking;
            this.currentSpeed = gameConfig.player.sneakSpeed;
        } else if (isDiving) {
            this.noiseRadius = 0;
            this.currentSpeed = gameConfig.player.diveSpeed;
        } else if (isSwimming) {
            this.noiseRadius = gameConfig.player.noiseRadius.swimming;
            this.currentSpeed = gameConfig.player.swimSpeed;
        } else {
            this.noiseRadius = gameConfig.player.noiseRadius.walking;
            this.currentSpeed = gameConfig.player.speed;
        }

        // Apply movement with water physics if swimming/diving
        if (!this.isDashing) {
            if (isSwimming || isDiving) {
                body.setDrag(100, 100);
                body.setMaxVelocity(this.currentSpeed, this.currentSpeed);
            } else {
                body.setDrag(0, 0);
                body.setMaxVelocity(gameConfig.player.speed * 2, gameConfig.player.speed * 2);
            }

            body.setVelocity(
                movement.x * this.currentSpeed,
                movement.y * this.currentSpeed
            );
        }

        // Normalize velocity for diagonal movement
        if (!this.isDashing && (movement.x !== 0 || movement.y !== 0)) {
            body.velocity.normalize().scale(this.currentSpeed);
        }

        // Update stamina and oxygen
        if (this.isDashing) {
            this.stamina = Math.max(0, this.stamina - 20 * (1/60)); // Drain stamina during dash
        } else if (movement.x === 0 && movement.y === 0) {
            this.stamina = Math.min(this.maxStamina, this.stamina + this.staminaRegenRate * (1/60));
        }

        if (isDiving) {
            this.oxygen = Math.max(0, this.oxygen - this.oxygenDrainRate * (1/60));
            if (this.oxygen <= 0) {
                this.surfaceFromDive();
            }
        } else {
            this.oxygen = Math.min(this.maxOxygen, this.oxygen + (this.oxygenDrainRate * 2) * (1/60));
        }

        // Update animations
        this.updateAnimation(movement);
    }

    private updateAnimation(movement: { x: number; y: number }): void {
        const isMoving = movement.x !== 0 || movement.y !== 0;
        const isSwimming = this.currentState === PlayerState.SWIMMING;
        const isDiving = this.currentState === PlayerState.DIVING;

        // Handle swimming/diving animations
        if (isSwimming || isDiving) {
            const currentAnim = this.anims.currentAnim?.key || '';
            if (isDiving && !currentAnim.includes('dive')) {
                this.play('dive', true);
            } else if (isSwimming && !currentAnim.includes('swim')) {
                this.play(isMoving ? 'swim' : 'swim_idle', true);
            }
        } else {
            // Handle ground animations
            const prefix = this.isStealthMode ? 'stealth' : 
                isMoving ? 'walk' : 'idle';
            
            const direction = movement.y > 0 ? 'down' : 
                movement.y < 0 ? 'up' : 
                this.anims.currentAnim ? this.anims.currentAnim.key.split('_')[1] : 'down';

            this.play(`${prefix}_${direction}`, true);
        }

        // Flip sprite based on horizontal movement
        if (movement.x !== 0) {
            this.setFlipX(movement.x < 0);
        }
    }

    public dash(): void {
        if (this.isDashing || this.dashCooldown) return;

        const body = this.body as Phaser.Physics.Arcade.Body;
        const dashSpeed = this.currentSpeed * 3;

        // Start dash
        this.isDashing = true;
        body.velocity.normalize().scale(dashSpeed);

        // End dash after duration
        this.scene.time.delayedCall(this.dashDuration, () => {
            this.isDashing = false;
            this.dashCooldown = true;

            // Reset cooldown
            this.scene.time.delayedCall(this.dashCooldownTime, () => {
                this.dashCooldown = false;
            });
        });
    }

    public isDashAvailable(): boolean {
        return !this.isDashing && !this.dashCooldown;
    }

    public getStealthMode(): boolean {
        return this.isStealthMode;
    }

    public getSpeed(): number {
        return this.currentSpeed;
    }

    public setSpeed(speed: number): void {
        this.currentSpeed = speed;
    }

    public setPlayerState(state: PlayerStateType): void {
        this.currentState = state;
    }

    public getPlayerState(): PlayerStateType {
        return this.currentState;
    }

    public setStealthed(isStealthed: boolean): void {
        if (isStealthed) {
            this.setPlayerState(PlayerState.STEALTHED);
        } else if (this.currentState === PlayerState.STEALTHED) {
            this.setPlayerState(PlayerState.NORMAL);
        }
    }

    public getStaminaPercentage(): number {
        return (this.stamina / this.maxStamina) * 100;
    }

    public getNoiseRadius(): number {
        return this.noiseRadius;
    }

    public isInvincible(): boolean {
        return this.currentState === PlayerState.INVULNERABLE;
    }

    public getOxygenPercentage(): number {
        return (this.oxygen / this.maxOxygen) * 100;
    }

    public surfaceFromDive(): void {
        if (this.currentState === PlayerState.DIVING) {
            this.setPlayerState(PlayerState.SWIMMING);
            this.play('swim');
        }
    }

    public dive(): void {
        if (this.currentState === PlayerState.SWIMMING && this.oxygen > 0) {
            this.setPlayerState(PlayerState.DIVING);
            this.play('dive');
        }
    }

    public startSwimming(): void {
        if (this.currentState === PlayerState.NORMAL) {
            this.setPlayerState(PlayerState.SWIMMING);
            this.play('swim');
        }
    }

    public stopSwimming(): void {
        if (this.currentState === PlayerState.SWIMMING) {
            this.setPlayerState(PlayerState.NORMAL);
            this.play('idle_down');
        }
    }
}
