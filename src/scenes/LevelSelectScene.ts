import { Scene } from 'phaser';
import { LevelManager, LevelData } from '../systems/LevelManager';
import { ScoreManager } from '../systems/ScoreManager';

export class LevelSelectScene extends Scene {
    private levelManager: LevelManager;
    private scoreManager: ScoreManager;
    private menuItems: Phaser.GameObjects.Container[] = [];
    private selectedIndex: number = 0;

    constructor() {
        super({ key: 'LevelSelectScene' });
        this.levelManager = new LevelManager();
        this.scoreManager = new ScoreManager();
    }

    create(): void {
        // Add background
        this.add.rectangle(0, 0, 800, 600, 0x000000)
            .setOrigin(0, 0)
            .setAlpha(0.9);

        // Add title
        this.add.text(400, 50, 'DUCK HEIST', {
            fontSize: '48px',
            fontStyle: 'bold',
            color: '#ffffff'
        }).setOrigin(0.5);

        // Add subtitle
        this.add.text(400, 100, 'Select Mission', {
            fontSize: '24px',
            color: '#ffffff'
        }).setOrigin(0.5);

        // Create level select menu
        this.createLevelMenu();

        // Add controls info
        this.add.text(400, 550, 'Arrow Keys to Navigate | SPACE to Select | ESC for Title Screen', {
            fontSize: '16px',
            color: '#ffffff'
        }).setOrigin(0.5);

        // Set up keyboard input
        this.input.keyboard?.on('keydown-UP', () => this.changeSelection(-1));
        this.input.keyboard?.on('keydown-DOWN', () => this.changeSelection(1));
        this.input.keyboard?.on('keydown-SPACE', () => this.selectLevel());
        this.input.keyboard?.on('keydown-ESC', () => this.scene.start('TitleScene'));
    }

    private createLevelMenu(): void {
        const levels = this.levelManager.getLevels();
        const startY = 150;
        const spacing = 80;

        levels.forEach((level, index) => {
            const container = this.add.container(400, startY + index * spacing);

            // Level name and difficulty
            const nameText = this.add.text(0, 0, this.formatLevelText(level), {
                fontSize: '24px',
                color: level.unlocked ? '#ffffff' : '#666666'
            }).setOrigin(0.5);

            // Description
            const descText = this.add.text(0, 25, level.description, {
                fontSize: '16px',
                color: level.unlocked ? '#cccccc' : '#444444'
            }).setOrigin(0.5);

            // Best score and grade
            let scoreText: Phaser.GameObjects.Text | undefined;
            if (level.bestScore) {
                scoreText = this.add.text(0, 45,
                    `Best: ${level.bestScore.total} pts (Grade ${level.bestGrade})`, {
                    fontSize: '14px',
                    color: '#ffff00'
                }).setOrigin(0.5);
            }

            // Add lock icon for locked levels
            if (!level.unlocked) {
                const lockIcon = this.add.text(-150, 0, '🔒', {
                    fontSize: '24px'
                }).setOrigin(0.5);
                container.add(lockIcon);
            }

            // Add all elements to container
            container.add(nameText);
            container.add(descText);
            if (scoreText) container.add(scoreText);

            this.menuItems.push(container);
        });

        // Highlight initial selection
        this.updateSelection();
    }

    private formatLevelText(level: LevelData): string {
        const stars = '★'.repeat(level.difficulty) + '☆'.repeat(5 - level.difficulty);
        return `${level.name} ${stars}`;
    }

    private changeSelection(direction: number): void {
        const newIndex = this.selectedIndex + direction;
        if (newIndex >= 0 && newIndex < this.menuItems.length) {
            this.selectedIndex = newIndex;
            this.updateSelection();
        }
    }

    private updateSelection(): void {
        this.menuItems.forEach((container, index) => {
            const scale = index === this.selectedIndex ? 1.1 : 1;
            container.setScale(scale);

            // Add selection indicator
            if (index === this.selectedIndex) {
                (container.getAt(0) as Phaser.GameObjects.Text).setStyle({ color: '#ffff00' });
            } else {
                const level = this.levelManager.getLevels()[index];
                (container.getAt(0) as Phaser.GameObjects.Text).setStyle({
                    color: level.unlocked ? '#ffffff' : '#666666'
                });
            }
        });
    }

    private selectLevel(): void {
        const selectedLevel = this.levelManager.getLevels()[this.selectedIndex];
        if (selectedLevel.unlocked) {
            this.levelManager.setCurrentLevel(this.selectedIndex);
            this.scene.start(selectedLevel.key);
        } else {
            // Play error sound or show message
            this.add.text(400, 500, 'Complete previous level to unlock!', {
                fontSize: '20px',
                color: '#ff0000'
            }).setOrigin(0.5);
        }
    }
}
