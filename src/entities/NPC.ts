import { Entity } from './Entity';

export enum NPCState {
    IDLE = 'idle',
    PATROL = 'patrol',
    CHASE = 'chase',
    ALERT = 'alert',
    SLEEP = 'sleep'
}

export interface NPCConfig {
    patrolSpeed: number;
    chaseSpeed: number;
    detectionRadius: number;
    fieldOfView: number;  // in degrees
    patrolPath?: Phaser.Types.Math.Vector2Like[];
    alertDuration: number;
    isAggressive: boolean;
}

export class NPC extends Entity {
    protected currentState: NPCState = NPCState.IDLE;
    protected config: NPCConfig;
    protected target?: Phaser.GameObjects.Sprite;
    protected patrolIndex: number = 0;
    protected patrolDirection: number = 1;
    protected lastKnownTargetPosition?: Phaser.Math.Vector2;
    protected alertTimer: number = 0;
    protected visionCone?: Phaser.GameObjects.Graphics;
    protected detectionMeter: number = 0;

    constructor(scene: Phaser.Scene, x: number, y: number, texture: string, config: NPCConfig) {
        super(scene, x, y, texture);
        this.config = config;
        
        // Setup physics body
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setSize(24, 24);
        body.setOffset(4, 8);
        
        // Create vision cone for debug purposes
        if (scene.game.config.physics?.arcade?.debug) {
            this.createVisionCone();
        }
    }

    protected createVisionCone(): void {
        this.visionCone = this.scene.add.graphics();
        this.visionCone.setDepth(100);
    }

    protected updateVisionCone(): void {
        if (!this.visionCone) return;

        this.visionCone.clear();
        this.visionCone.lineStyle(1, 0xff0000, 0.5);
        
        const angle = Phaser.Math.DegToRad(this.config.fieldOfView / 2);
        const direction = this.flipX ? Math.PI : 0; // Adjust based on sprite direction
        
        this.visionCone.beginPath();
        this.visionCone.moveTo(this.x, this.y);
        this.visionCone.lineTo(
            this.x + Math.cos(direction - angle) * this.config.detectionRadius,
            this.y + Math.sin(direction - angle) * this.config.detectionRadius
        );
        this.visionCone.arc(
            this.x, this.y,
            this.config.detectionRadius,
            direction - angle,
            direction + angle
        );
        this.visionCone.lineTo(this.x, this.y);
        this.visionCone.strokePath();
        this.visionCone.fillStyle(0xff0000, 0.2);
        this.visionCone.fill();
    }

    public update(time: number, delta: number): void {
        super.update(time, delta);

        // Update vision cone if debug is enabled
        if (this.visionCone) {
            this.updateVisionCone();
        }

        // Update alert timer
        if (this.alertTimer > 0) {
            this.alertTimer -= delta;
            if (this.alertTimer <= 0) {
                this.returnToPatrol();
            }
        }

        // State machine
        switch (this.currentState) {
            case NPCState.PATROL:
                this.updatePatrol();
                break;
            case NPCState.CHASE:
                this.updateChase();
                break;
            case NPCState.ALERT:
                this.updateAlert();
                break;
            case NPCState.SLEEP:
                // Do nothing while sleeping
                break;
            default:
                this.updateIdle();
        }

        // Check for target in vision
        this.checkVision();
    }

    protected checkVision(): void {
        if (!this.target || this.currentState === NPCState.SLEEP) return;

        const distance = Phaser.Math.Distance.Between(
            this.x, this.y,
            this.target.x, this.target.y
        );

        if (distance <= this.config.detectionRadius) {
            const angle = Phaser.Math.Angle.Between(
                this.x, this.y,
                this.target.x, this.target.y
            );

            const directionAngle = this.flipX ? Math.PI : 0;
            const angleDiff = Phaser.Math.Angle.Wrap(angle - directionAngle);
            
            if (Math.abs(angleDiff) <= Phaser.Math.DegToRad(this.config.fieldOfView / 2)) {
                this.onTargetSpotted();
            }
        }
    }

    protected onTargetSpotted(): void {
        if (this.currentState === NPCState.SLEEP) return;

        this.detectionMeter += 0.1;
        if (this.detectionMeter >= 1) {
            if (this.config.isAggressive) {
                this.setState(NPCState.CHASE);
            } else {
                this.setState(NPCState.ALERT);
            }
            this.lastKnownTargetPosition = new Phaser.Math.Vector2(
                this.target!.x,
                this.target!.y
            );
        }
    }

    protected updatePatrol(): void {
        if (!this.config.patrolPath || this.config.patrolPath.length === 0) return;

        const currentPoint = this.config.patrolPath[this.patrolIndex];
        const distance = Phaser.Math.Distance.Between(
            this.x, this.y,
            currentPoint.x, currentPoint.y
        );

        if (distance < 5) {
            // Reached patrol point, move to next
            if (this.patrolIndex >= this.config.patrolPath.length - 1) {
                this.patrolDirection = -1;
            } else if (this.patrolIndex <= 0) {
                this.patrolDirection = 1;
            }
            this.patrolIndex += this.patrolDirection;
        } else {
            // Move towards patrol point
            const angle = Phaser.Math.Angle.Between(
                this.x, this.y,
                currentPoint.x, currentPoint.y
            );
            
            const body = this.body as Phaser.Physics.Arcade.Body;
            body.setVelocity(
                Math.cos(angle) * this.config.patrolSpeed,
                Math.sin(angle) * this.config.patrolSpeed
            );

            // Update sprite direction
            this.setFlipX(body.velocity.x < 0);
        }
    }

    protected updateChase(): void {
        if (!this.target) return;

        const angle = Phaser.Math.Angle.Between(
            this.x, this.y,
            this.target.x, this.target.y
        );
        
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setVelocity(
            Math.cos(angle) * this.config.chaseSpeed,
            Math.sin(angle) * this.config.chaseSpeed
        );

        // Update sprite direction
        this.setFlipX(body.velocity.x < 0);

        // Update last known position
        this.lastKnownTargetPosition = new Phaser.Math.Vector2(
            this.target.x,
            this.target.y
        );
    }

    protected updateAlert(): void {
        if (!this.lastKnownTargetPosition) {
            this.returnToPatrol();
            return;
        }

        const distance = Phaser.Math.Distance.Between(
            this.x, this.y,
            this.lastKnownTargetPosition.x,
            this.lastKnownTargetPosition.y
        );

        if (distance < 5) {
            // Reached last known position, look around briefly then return to patrol
            if (this.alertTimer <= 0) {
                this.alertTimer = this.config.alertDuration;
            }
        } else {
            // Move towards last known position
            const angle = Phaser.Math.Angle.Between(
                this.x, this.y,
                this.lastKnownTargetPosition.x,
                this.lastKnownTargetPosition.y
            );
            
            const body = this.body as Phaser.Physics.Arcade.Body;
            body.setVelocity(
                Math.cos(angle) * this.config.patrolSpeed,
                Math.sin(angle) * this.config.patrolSpeed
            );

            // Update sprite direction
            this.setFlipX(body.velocity.x < 0);
        }
    }

    protected updateIdle(): void {
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setVelocity(0, 0);
    }

    public setNPCState(state: NPCState): void {
        if (state === this.currentState) return;

        this.currentState = state;
        switch (state) {
            case NPCState.ALERT:
                this.alertTimer = this.config.alertDuration;
                break;
            case NPCState.PATROL:
                this.detectionMeter = 0;
                break;
            case NPCState.SLEEP:
                const body = this.body as Phaser.Physics.Arcade.Body;
                body.setVelocity(0, 0);
                break;
        }
    }

    public setTarget(target: Phaser.GameObjects.Sprite): void {
        this.target = target;
    }

    protected returnToPatrol(): void {
        this.setState(NPCState.PATROL);
        this.lastKnownTargetPosition = undefined;
        this.alertTimer = 0;
        this.detectionMeter = 0;
    }

    public putToSleep(duration: number): void {
        this.setState(NPCState.SLEEP);
        this.scene.time.delayedCall(duration, () => {
            this.returnToPatrol();
        });
    }

    public getState(): NPCState {
        return this.currentState;
    }

    public getDetectionMeter(): number {
        return this.detectionMeter;
    }
}
