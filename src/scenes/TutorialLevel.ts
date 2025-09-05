import { BaseScene } from './BaseScene';
import { TilesetGenerator } from '../utils/TilesetGenerator';
import { SafeTexture } from '../utils/SafeTexture';
import { Safe } from '../objects/Safe';
import { PowerUp } from '../objects/PowerUp';
import { PowerUpType } from '../types/PowerUpType';
import { Guard } from '../objects/Guard';
import { DistractionGame } from '../minigames/DistractionGame';

export class TutorialLevel extends BaseScene {
    private safe!: Safe;
    constructor() {
        super('TutorialLevel');
    }

    preload(): void {
        super.preload();
        
        // Generate textures
        TilesetGenerator.generateTilesetTextures(this);
        
        // Generate placeholder sprites
        import('../utils/PlaceholderSprites').then(module => {
            const PlaceholderSprites = module.PlaceholderSprites;
            PlaceholderSprites.generatePlayerSprite(this);
            PlaceholderSprites.generateGuardSprite(this);
            PlaceholderSprites.generateSafeSprite(this);
            PlaceholderSprites.generatePowerUpSprite(this, 'SPEED_BOOST');
            PlaceholderSprites.generatePowerUpSprite(this, 'STEALTH');
            PlaceholderSprites.generatePowerUpSprite(this, 'LOCK_MASTERY');
        });
        
        // Load the tutorial map
        this.levelLoader.preloadLevel('tutorial_map');
    }

    create(): void {
        // Load the map
        this.map = this.levelLoader.createLevel('tutorial_map');
        
        // Create player after map so it appears above the map layers
        super.create();
        
        // Set up collisions with obstacles
        this.setupCollisions();
        
        // Add guard with patrol path
        const guardPatrol = [
            new Phaser.Math.Vector2(200, 200),
            new Phaser.Math.Vector2(500, 200),
            new Phaser.Math.Vector2(500, 400),
            new Phaser.Math.Vector2(200, 400)
        ];
        const guard = new Guard(this, 200, 200, guardPatrol);
        this.guards.push(guard);

        // Add safe to the level (behind the guard's patrol)
        this.safe = new Safe(this, 350, 300, 3); // Easy difficulty for tutorial
        this.safe.on('unlocked', this.onSafeUnlocked, this);
        this.safe.on('failed', this.onSafeFailed, this);
        
        // Add a stealth power-up to help avoid the guard
        new PowerUp(this, 100, 300, {
            type: PowerUpType.STEALTH,
            duration: 20000, // 20 seconds
            effectStrength: 1 // Makes player harder to detect
        });

        // Add a lock mastery power-up near the safe
        new PowerUp(this, 250, 300, {
            type: PowerUpType.LOCK_MASTERY,
            duration: 30000, // 30 seconds
            effectStrength: 2 // Makes lock picking easier
        });

        // Add a speed power-up for escaping
        new PowerUp(this, 150, 150, {
            type: PowerUpType.SPEED_BOOST,
            duration: 10000, // 10 seconds
            effectStrength: 1.5 // 50% speed boost
        });
        
        // Show tutorial message
        const tutorialText = [
            'Welcome to Duck Heist!',
            'Use arrow keys to move around.',
            'Press SPACE to try picking locks.',
            'Press E to distract guards.',
            'Collect power-ups to gain special abilities.',
            'Avoid guard detection!',
            'Good luck, Agent Duck!'
        ].join('\n');
        
        this.add.text(16, 16, tutorialText, {
            fontSize: '18px',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
        }).setScrollFactor(0); // Make text stay on screen when camera moves
    }

    private onSafeUnlocked(): void {
        // Show success message
        const successText = this.add.text(400, 300, 'Safe Unlocked! Level Complete!', {
            fontSize: '24px',
            color: '#00ff00',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
        });
        successText.setOrigin(0.5);
        successText.setScrollFactor(0);

        // After 2 seconds, proceed to next level
        this.time.delayedCall(2000, () => {
            // TODO: Load next level
            console.log('Loading next level...');
        });
    }

    private onSafeFailed(): void {
        // Show failure message
        const failureText = this.add.text(400, 300, 'Lock picking failed! Try again!', {
            fontSize: '24px',
            color: '#ff0000',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
        });
        failureText.setOrigin(0.5);
        failureText.setScrollFactor(0);

        // Remove the message after 2 seconds
        this.time.delayedCall(2000, () => {
            failureText.destroy();
        });
    }

    update(time: number, delta: number): void {
        super.update(time, delta);
        
        // Handle guard distraction
        if (this.input.keyboard) {
            const eKey = this.input.keyboard.addKey('E');
            if (Phaser.Input.Keyboard.JustDown(eKey)) {
                this.tryDistractGuard();
            }
        }
    }

    private tryDistractGuard(): void {
        // Start the distraction minigame
        const config = {
            difficulty: 3, // Easy for tutorial
            onSuccess: () => {
                // On success, make nearby guards investigate a random point
                const guardDistanceThreshold = 200;
                const distractionPoint = new Phaser.Math.Vector2(
                    this.player.x + Phaser.Math.Between(-100, 100),
                    this.player.y + Phaser.Math.Between(-100, 100)
                );

                for (const guard of this.guards) {
                    const distance = Phaser.Math.Distance.Between(
                        guard.x, guard.y,
                        this.player.x, this.player.y
                    );

                    if (distance < guardDistanceThreshold) {
                        guard.investigate(distractionPoint);
                    }
                }
            },
            onFailure: () => {
                // On failure, alert nearby guards to the player's position
                const guardDistanceThreshold = 200;
                for (const guard of this.guards) {
                    const distance = Phaser.Math.Distance.Between(
                        guard.x, guard.y,
                        this.player.x, this.player.y
                    );

                    if (distance < guardDistanceThreshold) {
                        guard.investigate(new Phaser.Math.Vector2(this.player.x, this.player.y));
                    }
                }
            }
        };

        this.scene.add('DistractionGame', DistractionGame, true, config);
    }

    protected onPlayerDetected(): void {
        // Show detection message
        const detectionText = this.add.text(400, 300, 'Guard spotted you! Try again!', {
            fontSize: '24px',
            color: '#ff0000',
            backgroundColor: '#000000',
            padding: { x: 10, y: 5 }
        });
        detectionText.setOrigin(0.5);
        detectionText.setScrollFactor(0);

        // Reset player position after a delay
        this.time.delayedCall(2000, () => {
            this.player.setPosition(100, 100);
            detectionText.destroy();
        });
    }
}
