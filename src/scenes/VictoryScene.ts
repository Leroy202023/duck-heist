import { Scene } from 'phaser';
import { ScoreManager } from '../systems/ScoreManager';
import { LevelScore } from '../types/LevelScore';

interface VictorySceneData {
    score: LevelScore;
    nextLevel?: string;
}

export class VictoryScene extends Scene {
    private scoreManager: ScoreManager;
    private levelScore?: LevelScore;
    private nextLevel?: string;

    constructor() {
        super({ key: 'VictoryScene' });
        this.scoreManager = new ScoreManager();
    }

    init(data: VictorySceneData): void {
        this.levelScore = data.score;
        this.nextLevel = data.nextLevel;
    }

    create(): void {
        const centerX = this.cameras.main.centerX;
        const centerY = this.cameras.main.centerY;
        
        const totalScore = this.levelScore?.total ?? 0;

        // Create dark overlay
        this.add.rectangle(0, 0, 
            this.cameras.main.width, 
            this.cameras.main.height, 
            0x000000, 0.8
        ).setOrigin(0);

        // Victory text with scale animation
        const victoryText = this.add.text(centerX, 100, 'LEVEL COMPLETE!', {
            fontSize: '48px',
            fontStyle: 'bold',
            color: '#ffff00'
        }).setOrigin(0.5);

        this.tweens.add({
            targets: victoryText,
            scale: { from: 0, to: 1 },
            duration: 500,
            ease: 'Back.out'
        });

        // Add score breakdown
        if (this.levelScore) {
            const grade = this.scoreManager.getGrade(this.levelScore.total);
            
            const scoreTexts = [
                { label: 'Time Bonus', value: this.levelScore.timeBonus },
                { label: 'Stealth Bonus', value: this.levelScore.stealthBonus },
                { label: 'Power-ups Bonus', value: this.levelScore.powerUpsBonus },
                { label: 'Detections', value: -this.levelScore.detectionsCount * 200 },
                { label: 'TOTAL SCORE', value: this.levelScore.total }
            ];

            scoreTexts.forEach((item, index) => {
                // Score label
                this.add.text(centerX - 150, 200 + index * 40, item.label, {
                    fontSize: '24px',
                    color: '#ffffff'
                }).setOrigin(1, 0);

                // Score value with counting animation
                const scoreText = this.add.text(centerX + 150, 200 + index * 40, '0', {
                    fontSize: '24px',
                    color: item.value >= 0 ? '#00ff00' : '#ff0000'
                }).setOrigin(0, 0);

                // Animate score counting up
                this.tweens.addCounter({
                    from: 0,
                    to: item.value,
                    duration: 1000,
                    delay: index * 200,
                    onUpdate: (tween) => {
                        const value = Math.floor(tween.getValue() ?? 0);
                        scoreText.setText(value.toString());
                    }
                });
            });

            // Display grade with special effect
            const gradeText = this.add.text(centerX, 450, `GRADE: ${grade}`, {
                fontSize: '64px',
                fontStyle: 'bold',
                color: this.getGradeColor(grade)
            }).setOrigin(0.5);

            this.tweens.add({
                targets: gradeText,
                scale: { from: 2, to: 1 },
                alpha: { from: 0, to: 1 },
                duration: 1000,
                delay: 1500,
                ease: 'Back.out'
            });
        }

        // Add continue button
        const continueButton = this.add.text(centerX, 550, 
            this.nextLevel ? 'Next Level' : 'Level Select', {
            fontSize: '32px',
            color: '#ffffff',
            backgroundColor: '#444444',
            padding: { x: 20, y: 10 }
        })
        .setOrigin(0.5)
        .setInteractive()
        .on('pointerover', () => {
            continueButton.setScale(1.1);
            continueButton.setColor('#ffff00');
        })
        .on('pointerout', () => {
            continueButton.setScale(1);
            continueButton.setColor('#ffffff');
        })
        .on('pointerdown', () => {
            if (this.nextLevel) {
                this.scene.start(this.nextLevel);
            } else {
                this.scene.start('LevelSelectScene');
            }
        });

        // Add keyboard controls
        this.input.keyboard?.on('keydown-SPACE', () => {
            if (this.nextLevel) {
                this.scene.start(this.nextLevel);
            } else {
                this.scene.start('LevelSelectScene');
            }
        });

        // Add particles for celebration
        const particles = this.add.particles(0, 0, 'star', {
            lifespan: 2000,
            speed: { min: 100, max: 200 },
            scale: { start: 0.5, end: 0 },
            emitting: false,
            blendMode: 'ADD',
            frequency: 50
        });

        // Emit particles in a burst
        particles.emitParticleAt(centerX, centerY - 100, 30);
        this.time.addEvent({
            delay: 500,
            callback: () => particles.emitParticleAt(centerX, centerY - 100, 30),
            repeat: 3
        });
    }

    private getGradeColor(grade: string): string {
        switch (grade) {
            case 'S': return '#ffff00';  // Gold
            case 'A': return '#00ff00';  // Green
            case 'B': return '#00ffff';  // Cyan
            case 'C': return '#ff9900';  // Orange
            case 'D': return '#ff0000';  // Red
            default: return '#666666';    // Gray
        }
    }
}
