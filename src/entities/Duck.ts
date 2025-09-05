import { Scene } from 'phaser';
import { PowerUpType } from '../types/PowerUpType';

export class Duck extends Phaser.Physics.Arcade.Sprite {
    private moveSpeed: number = 200;
    private stealthSpeed: number = 100;
    public isInStealthMode: boolean = false;
    public canMove: boolean = true;
    private footstepSounds: { sound: Phaser.Sound.WebAudioSound; volume: number }[] = [];
    private currentPowerUp: PowerUpType | null = null;
    private powerUpDuration: number = 0;
    private powerUpTimer?: Phaser.Time.TimerEvent;

    constructor(scene: Scene, x: number, y: number) {
        super(scene, x, y, 'duck');
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Set up physics body
        this.setCollideWorldBounds(true);
        this.setBounce(0);
        this.setDrag(1000);

        // Load footstep sounds
        for (let i = 1; i <= 3; i++) {
            const sound = scene.sound.add(`footstep${i}`) as Phaser.Sound.WebAudioSound;
            this.footstepSounds.push({
                sound: sound,
                volume: 0.3
            });
        }

        // Initialize animations
        this.createAnimations();
    }

    private createAnimations(): void {
        // Idle animation
        this.scene.anims.create({
            key: 'duck_idle',
            frames: this.scene.anims.generateFrameNumbers('duck', { start: 0, end: 3 }),
            frameRate: 8,
            repeat: -1
        });

        // Walk animation
        this.scene.anims.create({
            key: 'duck_walk',
            frames: this.scene.anims.generateFrameNumbers('duck', { start: 4, end: 7 }),
            frameRate: 12,
            repeat: -1
        });

        // Stealth animation
        this.scene.anims.create({
            key: 'duck_stealth',
            frames: this.scene.anims.generateFrameNumbers('duck', { start: 8, end: 11 }),
            frameRate: 8,
            repeat: -1
        });
    }

    public enableMovement(): void {
        this.canMove = true;
    }

    public disableMovement(): void {
        this.canMove = false;
        this.setVelocity(0);
    }

    public setStealthMode(isStealthMode: boolean): void {
        this.isInStealthMode = isStealthMode;
        if (isStealthMode) {
            this.setTint(0x666666);
            this.play('duck_stealth');
        } else {
            this.clearTint();
            this.play('duck_walk');
        }
    }

    public applyPowerUp(type: PowerUpType, duration: number): void {
        // Clear any existing power-up
        if (this.powerUpTimer) {
            this.powerUpTimer.destroy();
        }

        this.currentPowerUp = type;
        this.powerUpDuration = duration;

        // Apply power-up effects
        switch (type) {
            case PowerUpType.SPEED_QUACK:
                this.moveSpeed *= 1.5;
                this.stealthSpeed *= 1.5;
                break;
            case PowerUpType.STEALTH_FEATHERS:
                this.setAlpha(0.5);
                break;
            case PowerUpType.STEALTH:
                // Reduce footstep sound volume
                this.footstepSounds.forEach(soundObj => soundObj.volume = 0.1);
                break;
        }

        // Set up timer to remove power-up
        this.powerUpTimer = this.scene.time.delayedCall(duration, () => {
            this.removePowerUp();
        });
    }

    private removePowerUp(): void {
        switch (this.currentPowerUp) {
            case PowerUpType.SPEED_QUACK:
                this.moveSpeed = 200;
                this.stealthSpeed = 100;
                break;
            case PowerUpType.STEALTH_FEATHERS:
                this.setAlpha(1);
                break;
            case PowerUpType.STEALTH:
                this.footstepSounds.forEach(soundObj => soundObj.volume = 0.3);
                break;
        }

        this.currentPowerUp = null;
        this.powerUpDuration = 0;
    }

    private playFootstepSound(): void {
        if (this.body && this.body.velocity.lengthSq() > 0) {
            const soundObj = Phaser.Math.RND.pick(this.footstepSounds);
            if (!soundObj.sound.isPlaying) {
                soundObj.sound.volume = soundObj.volume;
                soundObj.sound.play();
            }
        }
    }

    public update(): void {
        if (!this.canMove) return;

        // Handle movement based on keyboard input
        const cursors = this.scene.input.keyboard!.createCursorKeys();
        const speed = this.isInStealthMode ? this.stealthSpeed : this.moveSpeed;

        // Update velocity based on input
        let velocityX = 0;
        let velocityY = 0;

        if (cursors.left.isDown || this.scene.input.keyboard!.addKey('A').isDown) {
            velocityX = -speed;
            this.flipX = true;
        } else if (cursors.right.isDown || this.scene.input.keyboard!.addKey('D').isDown) {
            velocityX = speed;
            this.flipX = false;
        }

        if (cursors.up.isDown || this.scene.input.keyboard!.addKey('W').isDown) {
            velocityY = -speed;
        } else if (cursors.down.isDown || this.scene.input.keyboard!.addKey('S').isDown) {
            velocityY = speed;
        }

        // Normalize diagonal movement
        if (velocityX !== 0 && velocityY !== 0) {
            const normalizedVelocity = new Phaser.Math.Vector2(velocityX, velocityY).normalize();
            velocityX = normalizedVelocity.x * speed;
            velocityY = normalizedVelocity.y * speed;
        }

        this.setVelocity(velocityX, velocityY);

        // Update animation
        if (velocityX !== 0 || velocityY !== 0) {
            if (!this.anims.isPlaying) {
                this.play(this.isInStealthMode ? 'duck_stealth' : 'duck_walk');
            }
            // Play footstep sound with a delay based on speed
            const stepDelay = this.isInStealthMode ? 500 : 300;
            if (this.scene.time.now % stepDelay < 20) {
                this.playFootstepSound();
            }
        } else {
            this.play('duck_idle');
        }
    }
}
