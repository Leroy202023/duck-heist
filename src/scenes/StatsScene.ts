import { Scene } from 'phaser';
import { SaveManager } from '../managers/SaveManager';

interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
}

export class StatsScene extends Scene {
    private saveManager: SaveManager;
    private achievements: Achievement[] = [
        {
            id: 'first_heist',
            name: 'First Score',
            description: 'Complete your first heist',
            icon: 'achievement_first'
        },
        {
            id: 'master_thief',
            name: 'Master Thief',
            description: 'Complete all levels with S rank',
            icon: 'achievement_master'
        },
        {
            id: 'speedrunner',
            name: 'Speed Runner',
            description: 'Complete any level in under 2 minutes',
            icon: 'achievement_speed'
        },
        {
            id: 'ghost',
            name: 'Like a Ghost',
            description: 'Complete a level without being detected',
            icon: 'achievement_ghost'
        },
        {
            id: 'collector',
            name: 'Collector',
            description: 'Find all collectibles in any level',
            icon: 'achievement_collect'
        }
    ];

    constructor() {
        super({ key: 'StatsScene' });
        this.saveManager = new SaveManager();
    }

    create(): void {
        // Create background
        this.createBackground();

        // Create title
        this.createTitle();

        // Create tabs
        this.createTabs();

        // Add return button
        this.createReturnButton();

        // Set up keyboard events
        this.input.keyboard!.on('keydown-ESC', () => this.returnToMainMenu());
    }

    private createBackground(): void {
        // Create gradient background
        const gradient = this.add.graphics();
        gradient.fillGradientStyle(0x000033, 0x000033, 0x000066, 0x000066, 1);
        gradient.fillRect(0, 0, this.cameras.main.width, this.cameras.main.height);

        // Add decorative stars
        for (let i = 0; i < 30; i++) {
            const x = Phaser.Math.Between(0, this.cameras.main.width);
            const y = Phaser.Math.Between(0, this.cameras.main.height);
            const star = this.add.circle(x, y, 1, 0xFFFFFF, 0.5);

            this.tweens.add({
                targets: star,
                alpha: 0,
                duration: Phaser.Math.Between(1000, 3000),
                yoyo: true,
                repeat: -1
            });
        }
    }

    private createTitle(): void {
        const titleText = this.add.text(
            this.cameras.main.centerX,
            30,
            'ACHIEVEMENTS & STATS',
            {
                fontSize: '36px',
                fontFamily: 'Arial Black',
                color: '#FFD700',
                stroke: '#000000',
                strokeThickness: 6
            }
        ).setOrigin(0.5);

        this.tweens.add({
            targets: titleText,
            scale: 1.05,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.InOut'
        });
    }

    private createTabs(): void {
        const tabData = [
            { text: 'Achievements', content: () => this.showAchievements() },
            { text: 'Statistics', content: () => this.showStatistics() },
            { text: 'Leaderboard', content: () => this.showLeaderboard() }
        ];

        const tabWidth = 200;
        const tabHeight = 40;
        const startX = this.cameras.main.centerX - ((tabData.length * tabWidth) / 2);

        tabData.forEach((tab, index) => {
            const x = startX + (index * tabWidth);
            const y = 100;

            const tabBackground = this.add.rectangle(x, y, tabWidth - 10, tabHeight, 0x000000, 0.7)
                .setInteractive();
            
            const tabText = this.add.text(x, y, tab.text, {
                fontSize: '24px',
                color: '#FFFFFF'
            }).setOrigin(0.5);

            // Add hover effects
            tabBackground.on('pointerover', () => {
                tabBackground.setFillStyle(0x333333);
                this.sound.play('menu_hover', { volume: 0.3 });
            });

            tabBackground.on('pointerout', () => {
                tabBackground.setFillStyle(0x000000);
            });

            tabBackground.on('pointerdown', () => {
                this.sound.play('menu_select', { volume: 0.5 });
                this.clearContent();
                tab.content();
            });
        });

        // Show achievements by default
        this.showAchievements();
    }

    private clearContent(): void {
        const y1 = 150;
        const y2 = this.cameras.main.height - 200;

        this.children.getAll()
            .forEach(obj => {
                // Check if the object has position properties
                const gameObj = obj as any;
                if (gameObj.y !== undefined && gameObj.y >= y1 && gameObj.y <= y2) {
                    obj.destroy();
                }
            });
    }

    private showAchievements(): void {
        const unlockedAchievements = this.saveManager.getGlobalAchievements();
        const startY = 200;
        const spacing = 80;

        this.achievements.forEach((achievement, index) => {
            const isUnlocked = unlockedAchievements.includes(achievement.id);
            const y = startY + (index * spacing);

            // Achievement icon
            const icon = this.add.image(100, y, achievement.icon)
                .setAlpha(isUnlocked ? 1 : 0.3);

            // Achievement name
            this.add.text(160, y - 15, achievement.name, {
                fontSize: '24px',
                color: isUnlocked ? '#FFD700' : '#666666',
                fontStyle: 'bold'
            });

            // Achievement description
            this.add.text(160, y + 15, achievement.description, {
                fontSize: '16px',
                color: isUnlocked ? '#FFFFFF' : '#444444'
            });

            if (isUnlocked) {
                // Add sparkle effect
                this.createSparkleEffect(100, y);
            }
        });

        // Show completion percentage
        const completionPercent = Math.round(
            (unlockedAchievements.length / this.achievements.length) * 100
        );

        this.add.text(
            this.cameras.main.centerX,
            this.cameras.main.height - 50,
            `Completion: ${completionPercent}%`,
            {
                fontSize: '24px',
                color: '#FFD700',
                fontStyle: 'bold'
            }
        ).setOrigin(0.5);
    }

    private showStatistics(): void {
        const stats = this.calculateStats();
        const startY = 200;
        const spacing = 40;

        const categories = [
            { label: 'Total Score', value: stats.totalScore.toLocaleString() },
            { label: 'Heists Completed', value: stats.heistsCompleted },
            { label: 'Perfect Heists', value: stats.perfectHeists },
            { label: 'Total Time Played', value: this.formatTime(stats.totalTimePlayed) },
            { label: 'Times Detected', value: stats.timesDetected },
            { label: 'Power-ups Used', value: stats.powerupsUsed },
            { label: 'Best Time (Bank)', value: this.formatTime(stats.bestTimes.bank) },
            { label: 'Best Time (Museum)', value: this.formatTime(stats.bestTimes.museum) },
            { label: 'Best Time (Casino)', value: this.formatTime(stats.bestTimes.casino) }
        ];

        categories.forEach((category, index) => {
            const y = startY + (index * spacing);

            this.add.text(200, y, category.label, {
                fontSize: '20px',
                color: '#FFFFFF',
                fontStyle: 'bold'
            });

            this.add.text(600, y, category.value.toString(), {
                fontSize: '20px',
                color: '#FFD700',
                align: 'right'
            }).setOrigin(1, 0);
        });
    }

    private showLeaderboard(): void {
        // This would typically connect to an online service
        // For now, we'll just show local best scores
        const levels = ['BankLevel', 'MuseumLevel', 'CasinoLevel'];
        const startY = 200;
        const spacing = 150;

        levels.forEach((level, index) => {
            const y = startY + (index * spacing);
            const progress = this.saveManager.getLevelProgress(level);

            // Level header
            this.add.text(this.cameras.main.centerX, y, 
                level.replace('Level', ' Heist'), {
                fontSize: '28px',
                color: '#FFD700',
                fontStyle: 'bold'
            }).setOrigin(0.5);

            // Personal best
            this.add.text(this.cameras.main.centerX, y + 40,
                `Personal Best: ${progress.bestScore.toLocaleString()} pts`, {
                fontSize: '24px',
                color: '#FFFFFF'
            }).setOrigin(0.5);

            // Best time
            if (progress.bestTime > 0) {
                this.add.text(this.cameras.main.centerX, y + 70,
                    `Fastest Time: ${this.formatTime(progress.bestTime)}`, {
                    fontSize: '20px',
                    color: '#CCCCCC'
                }).setOrigin(0.5);
            }
        });
    }

    private calculateStats() {
        const levels = ['BankLevel', 'MuseumLevel', 'CasinoLevel'];
        let totalScore = 0;
        let heistsCompleted = 0;
        let perfectHeists = 0;
        let totalTimePlayed = 0;
        let timesDetected = 0;
        let powerupsUsed = 0;
        const bestTimes = {
            bank: 0,
            museum: 0,
            casino: 0
        };

        levels.forEach(level => {
            const progress = this.saveManager.getLevelProgress(level);
            totalScore += progress.bestScore;
            if (progress.completed) heistsCompleted++;
            if (progress.bestScore >= 10000) perfectHeists++;
            // Other stats would be tracked in the SaveManager

            // Update best times
            switch (level) {
                case 'BankLevel':
                    bestTimes.bank = progress.bestTime;
                    break;
                case 'MuseumLevel':
                    bestTimes.museum = progress.bestTime;
                    break;
                case 'CasinoLevel':
                    bestTimes.casino = progress.bestTime;
                    break;
            }
        });

        return {
            totalScore,
            heistsCompleted,
            perfectHeists,
            totalTimePlayed,
            timesDetected,
            powerupsUsed,
            bestTimes
        };
    }

    private formatTime(ms: number): string {
        if (ms === 0) return 'N/A';
        
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    private createSparkleEffect(x: number, y: number): void {
        const particles = this.add.particles(x, y, 'sparkle', {
            speed: { min: 20, max: 40 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.4, end: 0 },
            alpha: { start: 0.6, end: 0 },
            lifespan: 1000,
            quantity: 1,
            frequency: 500,
            tint: 0xFFD700
        });
    }

    private createReturnButton(): void {
        const button = this.add.rectangle(
            100,
            this.cameras.main.height - 50,
            160,
            40,
            0x000000,
            0.7
        ).setInteractive();

        const buttonText = this.add.text(
            100,
            this.cameras.main.height - 50,
            'Return',
            {
                fontSize: '24px',
                color: '#FFFFFF'
            }
        ).setOrigin(0.5);

        // Add hover effects
        button.on('pointerover', () => {
            button.setFillStyle(0x333333);
            this.sound.play('menu_hover', { volume: 0.3 });
        });

        button.on('pointerout', () => {
            button.setFillStyle(0x000000);
        });

        button.on('pointerdown', () => this.returnToMainMenu());
    }

    private returnToMainMenu(): void {
        this.sound.play('menu_back', { volume: 0.3 });
        
        this.cameras.main.fade(500, 0, 0, 0, true, (camera: Phaser.Cameras.Scene2D.Camera, progress: number) => {
            if (progress === 1) {
                this.scene.start('MainMenuScene');
            }
        });
    }
}
