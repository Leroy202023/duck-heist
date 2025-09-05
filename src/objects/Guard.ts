import { Scene } from 'phaser';

export enum GuardState {
    PATROLLING,
    INVESTIGATING,
    ALERTED,
    RETURNING
}

export class Guard extends Phaser.GameObjects.Sprite {
    protected patrolPoints: Phaser.Math.Vector2[];
    protected currentPatrolIndex: number = 0;
    protected guardState: GuardState = GuardState.PATROLLING;
    protected speed: number = 100;
    protected visionCone: Phaser.GameObjects.Arc;
    protected visionRange: number = 150;
    protected visionAngle: number = Math.PI / 2; // 90 degrees
    protected lastKnownPlayerPos?: Phaser.Math.Vector2;
    protected waitTimer?: Phaser.Time.TimerEvent;
    protected alertIcon?: Phaser.GameObjects.Sprite;

    constructor(scene: Scene, x: number, y: number, patrolPoints: Phaser.Math.Vector2[]) {
        super(scene, x, y, 'guard');
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.patrolPoints = patrolPoints;
        
        // Generate guard texture if it doesn't exist
        if (!scene.textures.exists('guard')) {
            this.generateGuardTexture();
        }

        // Create vision cone
        this.visionCone = scene.add.arc(x, y, this.visionRange, -this.visionAngle/2, this.visionAngle/2)
            .setFillStyle(0xffff00, 0.2)
            .setVisible(false);

        // Create alert icon
        this.alertIcon = scene.add.sprite(x, y - 40, 'alert_icon')
            .setVisible(false);

        // Set up physics body
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setSize(32, 32);
        body.setCollideWorldBounds(true);

        // Start patrol
        this.moveToNextPatrolPoint();

        // Generate alert icon if it doesn't exist
        if (!scene.textures.exists('alert_icon')) {
            this.generateAlertIconTexture();
        }
    }

    private generateGuardTexture(): void {
        const graphics = this.scene.add.graphics();
        
        // Body
        graphics.fillStyle(0x333333);
        graphics.fillRect(8, 8, 16, 16);
        
        // Head
        graphics.fillStyle(0x666666);
        graphics.fillCircle(16, 8, 8);
        
        // Flashlight
        graphics.fillStyle(0xcccccc);
        graphics.fillRect(20, 12, 8, 4);
        
        // Generate texture
        graphics.generateTexture('guard', 32, 32);
        graphics.destroy();
    }

    private generateAlertIconTexture(): void {
        const graphics = this.scene.add.graphics();
        
        // Exclamation mark
        graphics.lineStyle(3, 0xff0000);
        graphics.strokeCircle(8, 8, 6);
        graphics.fillStyle(0xff0000);
        graphics.fillRect(7, 2, 2, 8);
        graphics.fillRect(7, 11, 2, 2);
        
        // Generate texture
        graphics.generateTexture('alert_icon', 16, 16);
        graphics.destroy();
    }

    update(): void {
        const body = this.body as Phaser.Physics.Arcade.Body;

        // Update vision cone position and rotation
        this.visionCone.setPosition(this.x, this.y);
        this.visionCone.setRotation(this.rotation);

        // Update alert icon position
        if (this.alertIcon) {
            this.alertIcon.setPosition(this.x, this.y - 40);
        }

        switch (this.guardState) {
            case GuardState.PATROLLING:
                this.updatePatrol();
                break;
            case GuardState.INVESTIGATING:
                this.updateInvestigation();
                break;
            case GuardState.ALERTED:
                this.updateAlerted();
                break;
            case GuardState.RETURNING:
                this.updateReturning();
                break;
        }
    }

    private updatePatrol(): void {
        const body = this.body as Phaser.Physics.Arcade.Body;
        const currentTarget = this.patrolPoints[this.currentPatrolIndex];
        
        if (Phaser.Math.Distance.Between(this.x, this.y, currentTarget.x, currentTarget.y) < 5) {
            this.waitAtPoint();
        }
    }

    private updateInvestigation(): void {
        if (!this.lastKnownPlayerPos) return;
        
        const body = this.body as Phaser.Physics.Arcade.Body;
        if (Phaser.Math.Distance.Between(this.x, this.y, this.lastKnownPlayerPos.x, this.lastKnownPlayerPos.y) < 5) {
            this.returnToPatrol();
        } else {
            this.moveToPoint(this.lastKnownPlayerPos);
        }
    }

    private updateAlerted(): void {
        // Chase player logic will go here
    }

    private updateReturning(): void {
        const currentTarget = this.patrolPoints[this.currentPatrolIndex];
        if (Phaser.Math.Distance.Between(this.x, this.y, currentTarget.x, currentTarget.y) < 5) {
            this.state = GuardState.PATROLLING;
            this.moveToNextPatrolPoint();
        }
    }

    private moveToNextPatrolPoint(): void {
        this.currentPatrolIndex = (this.currentPatrolIndex + 1) % this.patrolPoints.length;
        this.moveToPoint(this.patrolPoints[this.currentPatrolIndex]);
    }

    private moveToPoint(point: Phaser.Math.Vector2): void {
        const body = this.body as Phaser.Physics.Arcade.Body;
        const angle = Phaser.Math.Angle.Between(this.x, this.y, point.x, point.y);
        
        body.setVelocity(
            Math.cos(angle) * this.speed,
            Math.sin(angle) * this.speed
        );
        
        this.rotation = angle;
    }

    private waitAtPoint(): void {
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setVelocity(0, 0);
        
        if (this.waitTimer) return;
        
        this.waitTimer = this.scene.time.delayedCall(2000, () => {
            this.waitTimer = undefined;
            this.moveToNextPatrolPoint();
        });
    }

    public investigate(point: Phaser.Math.Vector2): void {
        this.guardState = GuardState.INVESTIGATING;
        this.lastKnownPlayerPos = point;
        if (this.waitTimer) {
            this.waitTimer.destroy();
            this.waitTimer = undefined;
        }
        this.alertIcon?.setVisible(true);
        this.moveToPoint(point);
    }

    private returnToPatrol(): void {
        this.guardState = GuardState.RETURNING;
        this.lastKnownPlayerPos = undefined;
        this.alertIcon?.setVisible(false);
        this.moveToPoint(this.patrolPoints[this.currentPatrolIndex]);
    }

    public isPlayerInSight(player: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody): boolean {
        const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
        if (distance > this.visionRange) return false;

        const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
        const normalizedAngle = Phaser.Math.Angle.Normalize(angle - this.rotation);
        
        return Math.abs(normalizedAngle) <= this.visionAngle / 2;
    }

    destroy(): void {
        this.visionCone.destroy();
        this.alertIcon?.destroy();
        if (this.waitTimer) {
            this.waitTimer.destroy();
        }
        super.destroy();
    }
}
