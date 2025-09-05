import { Scene } from 'phaser';
import { GameConfig } from '../config/GameConfig';
import { Player } from './Player';

export enum GuardState {
    PATROL = 'patrol',
    ALERT = 'alert',
    CHASE = 'chase',
    SEARCH = 'search'
}

export class Guard extends Phaser.Physics.Arcade.Sprite {
    private currentState: GuardState = GuardState.PATROL;
    private patrolPath: Phaser.Math.Vector2[] = [];
    private currentPatrolPoint: number = 0;
    private visionCone!: Phaser.GameObjects.Graphics;
    private alertIcon!: Phaser.GameObjects.Sprite;
    private stateTimer: number = 0;
    private lastKnownPlayerPos?: Phaser.Math.Vector2;
    private visionRange: number;
    private visionAngle: number;
    private currentSpeed: number;

    constructor(scene: Scene, x: number, y: number, patrolPoints?: Phaser.Math.Vector2[]) {
        super(scene, x, y, 'guard');

        // Add to scene and enable physics
        scene.add.existing(this as unknown as Phaser.GameObjects.GameObject);
        scene.physics.add.existing(this as unknown as Phaser.GameObjects.GameObject);

        // Set up physics body
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setSize(32, 32);
        
        // Initialize vision properties
        this.visionRange = GameConfig.guard.visionRange;
        this.visionAngle = GameConfig.guard.visionAngle;
        this.currentSpeed = GameConfig.guard.patrolSpeed;

        // Create patrol path
        this.patrolPath = patrolPoints || this.createDefaultPatrol();

        // Create vision cone
        this.createVisionCone();

        // Create alert icon
        this.createAlertIcon();

        // Start patrolling
        this.updatePatrolMovement();
    }

    private createDefaultPatrol(): Phaser.Math.Vector2[] {
        // Create a simple square patrol around starting position
        const patrolRadius = 100;
        return [
            new Phaser.Math.Vector2(this.x - patrolRadius, this.y - patrolRadius),
            new Phaser.Math.Vector2(this.x + patrolRadius, this.y - patrolRadius),
            new Phaser.Math.Vector2(this.x + patrolRadius, this.y + patrolRadius),
            new Phaser.Math.Vector2(this.x - patrolRadius, this.y + patrolRadius)
        ];
    }

    private createVisionCone(): void {
        this.visionCone = this.scene.add.graphics();
        this.updateVisionCone();
    }

    private createAlertIcon(): void {
        this.alertIcon = this.scene.add.sprite(this.x, this.y - 40, 'alert-icon');
        this.alertIcon.setVisible(false);
    }

    update(time: number, delta: number): void {
        this.updateState(delta);
        this.updateMovement();
        this.updateVisionCone();
        this.checkVision();
    }

    private updateState(delta: number): void {
        this.stateTimer -= delta;

        if (this.stateTimer <= 0) {
            switch (this.currentState) {
                case GuardState.ALERT:
                    this.setGuardState(GuardState.SEARCH);
                    break;
                case GuardState.SEARCH:
                    this.setGuardState(GuardState.PATROL);
                    break;
            }
        }
    }

    private updateMovement(): void {
        switch (this.currentState) {
            case GuardState.PATROL:
                this.updatePatrolMovement();
                break;
            case GuardState.CHASE:
                this.updateChaseMovement();
                break;
            case GuardState.SEARCH:
                this.updateSearchMovement();
                break;
        }
    }

    private updatePatrolMovement(): void {
        if (!this.patrolPath.length) return;

        const targetPoint = this.patrolPath[this.currentPatrolPoint];
        const distance = Phaser.Math.Distance.Between(
            this.x, this.y,
            targetPoint.x, targetPoint.y
        );

        if (distance < 5) {
            // Move to next patrol point
            this.currentPatrolPoint = (this.currentPatrolPoint + 1) % this.patrolPath.length;
        } else {
            // Move towards current patrol point
            const angle = Phaser.Math.Angle.Between(
                this.x, this.y,
                targetPoint.x, targetPoint.y
            );

            this.setVelocity(
                Math.cos(angle) * this.currentSpeed,
                Math.sin(angle) * this.currentSpeed
            );

            // Update facing direction
            this.setFlipX(Math.cos(angle) < 0);
        }
    }

    private updateChaseMovement(): void {
        if (!this.lastKnownPlayerPos) return;

        const angle = Phaser.Math.Angle.Between(
            this.x, this.y,
            this.lastKnownPlayerPos.x, this.lastKnownPlayerPos.y
        );

        this.setVelocity(
            Math.cos(angle) * this.currentSpeed,
            Math.sin(angle) * this.currentSpeed
        );

        this.setFlipX(Math.cos(angle) < 0);
    }

    private updateSearchMovement(): void {
        if (!this.lastKnownPlayerPos) return;

        const distance = Phaser.Math.Distance.Between(
            this.x, this.y,
            this.lastKnownPlayerPos.x, this.lastKnownPlayerPos.y
        );

        if (distance < 5) {
            // Start searching in a random direction
            const randomAngle = Phaser.Math.Between(0, 360);
            this.lastKnownPlayerPos = new Phaser.Math.Vector2(
                this.x + Math.cos(randomAngle) * 100,
                this.y + Math.sin(randomAngle) * 100
            );
        } else {
            this.updateChaseMovement();
        }
    }

    private updateVisionCone(): void {
        const angle = this.flipX ? Math.PI : 0;
        const halfAngle = Phaser.Math.DegToRad(this.visionAngle / 2);

        this.visionCone.clear();
        this.visionCone.lineStyle(2, 0xffff00, 0.5);
        this.visionCone.beginPath();
        this.visionCone.moveTo(this.x, this.y);

        for (let a = angle - halfAngle; a <= angle + halfAngle; a += 0.1) {
            const x = this.x + Math.cos(a) * this.visionRange;
            const y = this.y + Math.sin(a) * this.visionRange;
            this.visionCone.lineTo(x, y);
        }

        this.visionCone.closePath();
        this.visionCone.fillStyle(0xffff00, 0.2);
        this.visionCone.fill();
    }

    private checkVision(): void {
        const player = this.scene.children.getByName('player') as Player;
        if (!player) return;

        const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
        const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
        const angleToPlayer = this.flipX ? Math.PI - angle : angle;

        const canSeePlayer = 
            distance <= this.visionRange &&
            Math.abs(angleToPlayer) <= Phaser.Math.DegToRad(this.visionAngle / 2) &&
            !player.getStealthMode();

        if (canSeePlayer) {
            this.spotPlayer(player);
        } else if (this.currentState === GuardState.CHASE) {
            this.setGuardState(GuardState.ALERT);
        }
    }

    private spotPlayer(player: Player): void {
        this.setGuardState(GuardState.CHASE);
        this.lastKnownPlayerPos = new Phaser.Math.Vector2(player.x, player.y);
        this.currentSpeed = GameConfig.guard.chaseSpeed;
    }

    public getState(): GuardState {
        return this.currentState;
    }

    public setGuardState(state: GuardState): void {
        this.currentState = state;
        this.alertIcon.setVisible(state !== GuardState.PATROL);

        switch (state) {
            case GuardState.ALERT:
                this.stateTimer = GameConfig.guard.alertDuration;
                this.currentSpeed = GameConfig.guard.patrolSpeed * 1.5;
                break;
            case GuardState.SEARCH:
                this.stateTimer = GameConfig.guard.searchDuration;
                this.currentSpeed = GameConfig.guard.patrolSpeed * 1.2;
                break;
            case GuardState.PATROL:
                this.stateTimer = -1;
                this.currentSpeed = GameConfig.guard.patrolSpeed;
                this.lastKnownPlayerPos = undefined;
                break;
            case GuardState.CHASE:
                this.stateTimer = -1;
                this.currentSpeed = GameConfig.guard.chaseSpeed;
                break;
        }
    }
}
