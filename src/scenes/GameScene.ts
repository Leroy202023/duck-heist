import { Scene } from 'phaser';

export class GameScene extends Scene {
    // Game state
    private playerMoney: number = 0;
    private duckValue: number = 5;  // Base value of each duck
    private ducksOwned: number = 1;
    private ducksStolen: number = 0;
    private moneyPerSecond: number = 0;
    private stealCooldown: number = 0;
    private lastUpdateTime: number = 0;
    private autoStealInterval: number = 1000; // 1 second
    private multiplier: number = 1;
    private prestige: number = 0;

    private formatNumber(num: number): string {
        const suffixes = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'];
        const tier = Math.floor(Math.log10(Math.abs(num)) / 3) || 0;
        if (tier === 0) return num.toFixed(1);
        const suffix = suffixes[tier];
        const scale = Math.pow(10, tier * 3);
        const scaled = num / scale;
        return scaled.toFixed(1) + suffix;
    }

    // UI Elements
    private moneyText!: Phaser.GameObjects.Text;
    private ducksText!: Phaser.GameObjects.Text;
    private mpsText!: Phaser.GameObjects.Text;
    private multiplierText!: Phaser.GameObjects.Text;
    private prestigeText!: Phaser.GameObjects.Text;
    private stealButton!: Phaser.GameObjects.Container;
    private buyDuckButton!: Phaser.GameObjects.Container;
    private upgradeButton!: Phaser.GameObjects.Container;

    // Duck farm visualization
    private duckSprites: (Phaser.GameObjects.Graphics | Phaser.GameObjects.Container)[] = [];
    private farmBackground!: Phaser.GameObjects.Graphics;
    private pondGraphics!: Phaser.GameObjects.Graphics;

    // Upgrades
    private stealPower: number = 1;
    private autoStealRate: number = 0;
    private duckCapacity: number = 10;

    constructor() {
        super({ key: 'GameScene' });
    }

    create(): void {
        // Set up mobile-responsive scaling
        this.setupMobileScaling();

        // Create farm background
        this.createFarmBackground();

        // Create pond
        this.createPond();

        // Create initial ducks
        this.createDucks();

        // Create UI
        this.createUI();

        // Create buttons
        this.createButtons();

        // Setup input handlers
        this.setupInputHandlers();

        // Start money generation
        this.startMoneyGeneration();

        // Load saved game data
        this.loadGameData();
    }

    private setupMobileScaling(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        if (width < 600) {
            this.scale.setGameSize(400, 600);
        }
    }

    private farms: { x: number; y: number; ducks: number; unlocked: boolean; }[] = [];
    private gridSize = 64; // Size of each grid cell
    private mapOffsetX = 0;
    private mapOffsetY = 0;

    private createFarmBackground(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Create a darker background for the map
        this.farmBackground = this.add.graphics();
        this.farmBackground.fillStyle(0x1a4422);
        this.farmBackground.fillRect(0, 0, width, height);

        // Create grid pattern for the map
        const graphics = this.add.graphics();
        graphics.lineStyle(1, 0x2a5432);

        // Draw vertical grid lines
        for (let x = 0; x <= width; x += this.gridSize) {
            graphics.moveTo(x, 0);
            graphics.lineTo(x, height);
        }

        // Draw horizontal grid lines
        for (let y = 0; y <= height; y += this.gridSize) {
            graphics.moveTo(0, y);
            graphics.lineTo(width, y);
        }
        graphics.stroke();

        // Initialize farms in a grid pattern
        for (let x = 0; x < 8; x++) {
            for (let y = 0; y < 8; y++) {
                this.farms.push({
                    x: x * this.gridSize + this.gridSize / 2,
                    y: y * this.gridSize + this.gridSize / 2,
                    ducks: x === 0 && y === 0 ? 5 : Math.floor(Math.random() * 20) + 10,
                    unlocked: x === 0 && y === 0 // Start with one farm unlocked
                });
            }
        }

        // Add farm title
        const title = this.add.text(width / 2, 30, '🦆 DUCK FARM 🦆', {
            fontSize: width < 600 ? '24px' : '32px',
            fontFamily: 'Arial Black',
            color: '#ffffff',
            stroke: '#8B4513',
            strokeThickness: 3
        }).setOrigin(0.5);
    }

    private createPond(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.pondGraphics = this.add.graphics();

        // Pond water
        this.pondGraphics.fillStyle(0x4682B4);
        this.pondGraphics.fillEllipse(width / 2, height * 0.7, width * 0.6, height * 0.2);

        // Pond border
        this.pondGraphics.lineStyle(4, 0x8B4513);
        this.pondGraphics.strokeEllipse(width / 2, height * 0.7, width * 0.6, height * 0.2);

        // Add water ripples animation
        this.tweens.add({
            targets: this.pondGraphics,
            scaleX: 1.02,
            scaleY: 1.02,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
    }

    private createDucks(): void {
        // Clear existing ducks
        this.duckSprites.forEach(duck => duck.destroy());
        this.duckSprites = [];

        // Create ducks for each farm
        this.farms.forEach((farm, index) => {
            if (farm.unlocked || farm.ducks > 0) {
                this.createFarmDisplay(farm, index);
            }
        });
    }

    private createFarmDisplay(farm: { x: number; y: number; ducks: number; unlocked: boolean; }, index: number): void {
        const farmContainer = this.add.container(farm.x + this.mapOffsetX, farm.y + this.mapOffsetY);
        
        // Farm background
        const farmBg = this.add.graphics();
        if (farm.unlocked) {
            farmBg.fillStyle(0x3a6442); // Owned farm color
        } else {
            farmBg.fillStyle(0x2a4432); // Unowned farm color
        }
        farmBg.fillRect(-this.gridSize/2 + 4, -this.gridSize/2 + 4, this.gridSize - 8, this.gridSize - 8);
        farmContainer.add(farmBg);

        // Add duck icon
        const duck = this.add.graphics();
        duck.fillStyle(0xFFD700);
        
        // Simplified duck shape
        duck.fillEllipse(-10, 0, 20, 12); // Body
        duck.fillCircle(-15, -8, 8); // Head
        
        // Duck beak
        duck.fillStyle(0xFFA500);
        duck.fillTriangle(-22, -10, -22, -6, -26, -8);
        
        // Duck eye
        duck.fillStyle(0x000000);
        duck.fillCircle(-18, -10, 1);

        farmContainer.add(duck);

        // Add duck count
        const countText = this.add.text(5, -5, farm.ducks.toString(), {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#ffffff'
        });
        farmContainer.add(countText);

        // Make farm interactive
        farmContainer.setSize(this.gridSize, this.gridSize);
        farmContainer.setInteractive();
        farmContainer.on('pointerdown', () => this.onFarmClick(index));

        // Add hover effect
        farmContainer.on('pointerover', () => {
            farmBg.clear();
            farmBg.fillStyle(farm.unlocked ? 0x4a7452 : 0x3a5442);
            farmBg.fillRect(-this.gridSize/2 + 4, -this.gridSize/2 + 4, this.gridSize - 8, this.gridSize - 8);
        });

        farmContainer.on('pointerout', () => {
            farmBg.clear();
            farmBg.fillStyle(farm.unlocked ? 0x3a6442 : 0x2a4432);
            farmBg.fillRect(-this.gridSize/2 + 4, -this.gridSize/2 + 4, this.gridSize - 8, this.gridSize - 8);
        });

        this.duckSprites.push(farmContainer);
    }

    private onFarmClick(index: number): void {
        const farm = this.farms[index];
        
        if (farm.unlocked) {
            // Handle clicking owned farm - maybe upgrade options
            this.showFarmUpgrades(index);
        } else if (this.canStealFrom(farm)) {
            // Attempt to steal ducks
            this.attemptSteal(index);
        } else {
            this.showFloatingText('❌ Cannot steal yet!', 0xFF6347);
        }
    }

    private createUI(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Stats panel background
        const statsBg = this.add.graphics();
        statsBg.fillStyle(0x000000, 0.7);
        statsBg.fillRoundedRect(10, 10, width * 0.3, 120, 10);

        // Top stats row
        this.moneyText = this.add.text(20, 20, `💰 $${this.formatNumber(this.playerMoney)}`, {
            fontSize: '20px',
            fontFamily: 'Arial Black',
            color: '#FFD700',
            stroke: '#000000',
            strokeThickness: 2
        });

        this.ducksText = this.add.text(20, 50, `🦆 ${this.formatNumber(this.ducksOwned)} ducks`, {
            fontSize: '18px',
            fontFamily: 'Arial',
            color: '#ffffff'
        });

        // Bottom stats row
        this.mpsText = this.add.text(20, 80, `💸 $${this.formatNumber(this.moneyPerSecond)}/s`, {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#90EE90'
        });

        // Right side stats
        this.multiplierText = this.add.text(width * 0.2, 20, `✨ ${this.formatNumber(this.multiplier)}x`, {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#FFA500'
        });

        this.prestigeText = this.add.text(width * 0.2, 50, `🌟 ${this.prestige}`, {
            fontSize: '16px',
            fontFamily: 'Arial',
            color: '#FF69B4'
        });

        // Help text
        this.add.text(20, height - 40, '👆 Click adjacent farms to steal ducks!', {
            fontSize: '14px',
            fontFamily: 'Arial',
            color: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 8, y: 4 }
        });
    }

    private createButtons(): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Buy Duck Button
        this.createBuyDuckButton(width, height);

        // Steal Duck Button
        this.createStealButton(width, height);

        // Upgrade Button
        this.createUpgradeButton(width, height);
    }

    private createBuyDuckButton(width: number, height: number): void {
        const buttonWidth = width < 600 ? 120 : 150;
        const buttonHeight = width < 600 ? 40 : 50;
        const buttonX = width * 0.25;
        const buttonY = height * 0.9;

        const buttonBg = this.add.graphics();
        buttonBg.fillStyle(0x32CD32);
        buttonBg.fillRoundedRect(buttonX - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 10);

        const buttonText = this.add.text(buttonX, buttonY, '🛒 Buy Duck', {
            fontSize: width < 600 ? '14px' : '16px',
            fontFamily: 'Arial Black',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.buyDuckButton = this.add.container(buttonX, buttonY, [buttonBg, buttonText]);
        this.buyDuckButton.setInteractive(
            new Phaser.Geom.Rectangle(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight),
            Phaser.Geom.Rectangle.Contains
        );

        this.buyDuckButton.on('pointerdown', () => this.buyDuck());
    }

    private createStealButton(width: number, height: number): void {
        const buttonWidth = width < 600 ? 120 : 150;
        const buttonHeight = width < 600 ? 40 : 50;
        const buttonX = width * 0.5;
        const buttonY = height * 0.9;

        const buttonBg = this.add.graphics();
        buttonBg.fillStyle(0xFF6347);
        buttonBg.fillRoundedRect(buttonX - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 10);

        const buttonText = this.add.text(buttonX, buttonY, '🥷 Steal Duck', {
            fontSize: width < 600 ? '14px' : '16px',
            fontFamily: 'Arial Black',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.stealButton = this.add.container(buttonX, buttonY, [buttonBg, buttonText]);
        this.stealButton.setInteractive(
            new Phaser.Geom.Rectangle(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight),
            Phaser.Geom.Rectangle.Contains
        );

        this.stealButton.on('pointerdown', () => this.stealDuck());
    }

    private createUpgradeButton(width: number, height: number): void {
        const buttonWidth = width < 600 ? 120 : 150;
        const buttonHeight = width < 600 ? 40 : 50;
        const buttonX = width * 0.75;
        const buttonY = height * 0.9;

        const buttonBg = this.add.graphics();
        buttonBg.fillStyle(0x9370DB);
        buttonBg.fillRoundedRect(buttonX - buttonWidth / 2, buttonY - buttonHeight / 2, buttonWidth, buttonHeight, 10);

        const buttonText = this.add.text(buttonX, buttonY, '⬆️ Upgrade', {
            fontSize: width < 600 ? '14px' : '16px',
            fontFamily: 'Arial Black',
            color: '#ffffff'
        }).setOrigin(0.5);

        this.upgradeButton = this.add.container(buttonX, buttonY, [buttonBg, buttonText]);
        this.upgradeButton.setInteractive(
            new Phaser.Geom.Rectangle(-buttonWidth / 2, -buttonHeight / 2, buttonWidth, buttonHeight),
            Phaser.Geom.Rectangle.Contains
        );

        this.upgradeButton.on('pointerdown', () => this.showUpgrades());
    }

    private setupInputHandlers(): void {
        // Mobile touch support
        if (this.sys.game.device.os.android || this.sys.game.device.os.iOS) {
            this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
                // Handle touch gestures
                if (pointer.y > this.cameras.main.height * 0.8) {
                    // Tapped bottom area - could trigger quick actions
                }
            });
        }

        // Keyboard shortcuts
        this.input.keyboard?.on('keydown-B', () => this.buyDuck());
        this.input.keyboard?.on('keydown-S', () => this.stealDuck());
        this.input.keyboard?.on('keydown-U', () => this.showUpgrades());
        this.input.keyboard?.on('keydown-ESC', () => this.scene.start('MainMenuScene'));
    }

    private startMoneyGeneration(): void {
        this.time.addEvent({
            delay: 1000, // Every second
            callback: () => {
                // Apply multiplier to money generation
                this.playerMoney += this.moneyPerSecond * this.multiplier;
                this.updateUI();

                // Auto-steal chance
                if (this.autoStealRate > 0 && Math.random() < this.autoStealRate) {
                    this.attemptAutoSteal();
                }
            },
            loop: true
        });
    }

    private buyDuck(): void {
        const cost = Math.floor(10 * Math.pow(1.1, this.ducksOwned));

        if (this.playerMoney >= cost && this.ducksOwned < this.duckCapacity) {
            this.playerMoney -= cost;
            this.ducksOwned++;
            this.moneyPerSecond += 0.5; // Each duck generates 0.5 money per second
            this.createDucks();
            this.updateUI();

            // Success feedback
            this.showFloatingText('🦆 Duck Bought!', 0x32CD32);
        } else {
            // Not enough money feedback
            this.showFloatingText('❌ Not enough money!', 0xFF6347);
        }
    }

    private stealDuck(): void {
        if (this.stealCooldown > 0) {
            this.showFloatingText(`⏰ Cooldown: ${this.stealCooldown}s`, 0xFFA500);
            return;
        }

        // Simulate stealing attempt
        const successChance = 0.3 + (this.stealPower * 0.1); // Base 30% + 10% per steal power level

        if (Math.random() < successChance) {
            this.ducksOwned++;
            this.ducksStolen++;
            this.moneyPerSecond += 0.3; // Stolen ducks are less productive
            this.createDucks();
            this.updateUI();

            this.showFloatingText('🎉 Duck Stolen!', 0xFFD700);
            this.stealCooldown = 30; // 30 second cooldown
        } else {
            // Failed steal
            this.showFloatingText('❌ Steal Failed!', 0xFF6347);
            this.stealCooldown = 15; // 15 second cooldown for failed attempts
        }

        // Start cooldown timer
        this.startStealCooldown();
    }

    private startStealCooldown(): void {
        const cooldownInterval = this.time.addEvent({
            delay: 1000,
            callback: () => {
                this.stealCooldown--;
                if (this.stealCooldown <= 0) {
                    cooldownInterval.destroy();
                }
            },
            loop: true
        });
    }

    private attemptAutoSteal(): void {
        // Find an unowned farm we can steal from
        const stealableFarms = this.farms.filter(f => !f.unlocked && this.canStealFrom(f));
        if (stealableFarms.length > 0) {
            const targetIndex = this.farms.indexOf(stealableFarms[Math.floor(Math.random() * stealableFarms.length)]);
            if (Math.random() < 0.1) { // 10% chance per auto-steal tick
                this.attemptSteal(targetIndex);
            }
        }
    }

    private canStealFrom(farm: { x: number; y: number; ducks: number; unlocked: boolean; }): boolean {
        // Check if there's an adjacent owned farm
        const farmIndex = this.farms.indexOf(farm);
        const row = Math.floor(farmIndex / 8);
        const col = farmIndex % 8;
        
        // Check adjacent farms (up, right, down, left)
        const adjacentPositions = [
            {row: row-1, col: col},
            {row: row, col: col+1},
            {row: row+1, col: col},
            {row: row, col: col-1}
        ];

        return adjacentPositions.some(pos => {
            if (pos.row < 0 || pos.row >= 8 || pos.col < 0 || pos.col >= 8) return false;
            const adjacentFarm = this.farms[pos.row * 8 + pos.col];
            return adjacentFarm.unlocked;
        });
    }

    private attemptSteal(farmIndex: number): void {
        const farm = this.farms[farmIndex];
        if (!farm || farm.unlocked) return;

        if (this.stealCooldown > 0) {
            this.showFloatingText(`⏰ Cooldown: ${this.stealCooldown}s`, 0xFFA500);
            return;
        }

        // Calculate steal success chance based on proximity to owned farms
        const baseChance = 0.3 + (this.stealPower * 0.1);
        const successChance = baseChance * this.multiplier;

        if (Math.random() < successChance) {
            // Successfully stole the farm
            farm.unlocked = true;
            this.ducksOwned += farm.ducks;
            this.ducksStolen += farm.ducks;
            this.moneyPerSecond += farm.ducks * 0.3; // Each stolen duck produces less
            this.createDucks();
            this.updateUI();

            this.showFloatingText(`🎉 Farm Stolen! +${farm.ducks} ducks`, 0xFFD700);
            this.stealCooldown = 30;
        } else {
            // Failed steal attempt
            this.showFloatingText('❌ Steal Failed!', 0xFF6347);
            this.stealCooldown = 15;
        }

        this.startStealCooldown();
    }

    private showFarmUpgrades(farmIndex: number): void {
        const farm = this.farms[farmIndex];
        if (!farm.unlocked) return;

        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Create upgrade menu
        const upgradePanel = this.add.graphics();
        upgradePanel.fillStyle(0x000000, 0.8);
        upgradePanel.fillRect(width * 0.1, height * 0.2, width * 0.8, height * 0.6);

        const upgrades = [
            { 
                name: '� Buy Duck', 
                cost: Math.floor(10 * Math.pow(1.1, farm.ducks)), 
                effect: () => {
                    farm.ducks++;
                    this.ducksOwned++;
                    this.moneyPerSecond += 0.5;
                }
            },
            { 
                name: '🏠 Expand Farm', 
                cost: Math.floor(100 * Math.pow(1.2, farm.ducks)), 
                effect: () => {
                    const addDucks = 5;
                    farm.ducks += addDucks;
                    this.ducksOwned += addDucks;
                    this.moneyPerSecond += addDucks * 0.5;
                }
            }
        ];

        upgrades.forEach((upgrade, index) => {
            const y = height * 0.3 + index * 60;

            const upgradeText = this.add.text(width * 0.2, y, `${upgrade.name} - $${this.formatNumber(upgrade.cost)}`, {
                fontSize: '16px',
                fontFamily: 'Arial',
                color: '#ffffff'
            });

            const buyButton = this.add.text(width * 0.7, y, 'Buy', {
                fontSize: '16px',
                fontFamily: 'Arial Black',
                color: '#FFD700',
                backgroundColor: '#333333',
                padding: { x: 10, y: 5 }
            }).setOrigin(0.5).setInteractive();

            buyButton.on('pointerdown', () => {
                if (this.playerMoney >= upgrade.cost) {
                    this.playerMoney -= upgrade.cost;
                    upgrade.effect();
                    this.createDucks();
                    this.updateUI();
                    upgradePanel.destroy();
                    upgradeText.destroy();
                    buyButton.destroy();
                    this.showFloatingText('⬆️ Upgraded!', 0x9370DB);
                } else {
                    this.showFloatingText('❌ Not enough money!', 0xFF6347);
                }
            });
        });

        // Close button
        const closeButton = this.add.text(width * 0.9, height * 0.25, '❌', {
            fontSize: '20px',
            color: '#ffffff'
        }).setInteractive();

        closeButton.on('pointerdown', () => {
            upgradePanel.destroy();
            upgrades.forEach((_, index) => {
                const y = height * 0.3 + index * 60;
                const elements = this.children.list.filter(child => 
                    child instanceof Phaser.GameObjects.Text && 
                    child.y === y
                );
                elements.forEach(element => element.destroy());
            });
            closeButton.destroy();
        });
    }

    private showUpgrades(): void {
        // Create upgrade menu
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const upgradePanel = this.add.graphics();
        upgradePanel.fillStyle(0x000000, 0.8);
        upgradePanel.fillRect(width * 0.1, height * 0.2, width * 0.8, height * 0.6);

        const upgrades = [
            { name: '🥷 Steal Power +1', cost: 100, effect: () => this.stealPower++ },
            { name: '🤖 Auto-Steal Rate +5%', cost: 200, effect: () => this.autoStealRate += 0.05 },
            { name: '🏠 Duck Capacity +5', cost: 300, effect: () => this.duckCapacity += 5 },
            { name: '💰 Money Multiplier x2', cost: 500, effect: () => this.moneyPerSecond *= 2 },
            { 
                name: '🌟 Prestige Reset', 
                cost: 1000000, 
                effect: () => {
                    const prestigePoints = Math.floor(Math.log10(this.playerMoney));
                    if (prestigePoints > 0) {
                        this.prestige += prestigePoints;
                        this.multiplier = Math.pow(1.1, this.prestige);  // 10% boost per prestige level
                        
                        // Reset game state
                        this.playerMoney = 100;
                        this.ducksOwned = 1;
                        this.ducksStolen = 0;
                        this.moneyPerSecond = 1;
                        this.stealPower = 1;
                        this.autoStealRate = 0;
                        this.duckCapacity = 10;
                        
                        // Reset UI
                        this.createDucks();
                        this.showFloatingText(`🌟 Prestiged! +${prestigePoints} points`, 0xFF69B4);
                        return true;
                    }
                    return false;
                }
            }
        ];

        upgrades.forEach((upgrade, index) => {
            const y = height * 0.3 + index * 60;

            const upgradeText = this.add.text(width * 0.2, y, `${upgrade.name} - $${upgrade.cost}`, {
                fontSize: '16px',
                fontFamily: 'Arial',
                color: '#ffffff'
            });

            const buyButton = this.add.text(width * 0.7, y, 'Buy', {
                fontSize: '16px',
                fontFamily: 'Arial Black',
                color: '#FFD700',
                backgroundColor: '#333333',
                padding: { x: 10, y: 5 }
            }).setOrigin(0.5).setInteractive();

            buyButton.on('pointerdown', () => {
                if (this.playerMoney >= upgrade.cost) {
                    this.playerMoney -= upgrade.cost;
                    upgrade.effect();
                    this.updateUI();
                    upgradePanel.destroy();
                    upgradeText.destroy();
                    buyButton.destroy();
                    this.showUpgrades(); // Refresh menu
                    this.showFloatingText('⬆️ Upgraded!', 0x9370DB);
                } else {
                    this.showFloatingText('❌ Not enough money!', 0xFF6347);
                }
            });
        });

        // Close button
        const closeButton = this.add.text(width * 0.9, height * 0.25, '❌', {
            fontSize: '20px',
            color: '#ffffff'
        }).setInteractive();

        closeButton.on('pointerdown', () => {
            upgradePanel.destroy();
            upgrades.forEach((_, index) => {
                // Clean up upgrade elements (simplified)
            });
            closeButton.destroy();
        });
    }

    private showFloatingText(text: string, color: number): void {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        const floatingText = this.add.text(width / 2, height / 2, text, {
            fontSize: '20px',
            fontFamily: 'Arial Black',
            color: `#${color.toString(16).padStart(6, '0')}`
        }).setOrigin(0.5);

        this.tweens.add({
            targets: floatingText,
            y: height / 2 - 50,
            alpha: 0,
            duration: 2000,
            onComplete: () => floatingText.destroy()
        });
    }

    private updateUI(): void {
        this.moneyText.setText(`💰 Money: $${this.formatNumber(this.playerMoney)}`);
        this.ducksText.setText(`🦆 Ducks: ${this.formatNumber(this.ducksOwned)}/${this.formatNumber(this.duckCapacity)}`);
        this.mpsText.setText(`💸 $/sec: ${this.formatNumber(this.moneyPerSecond)}`);
        this.multiplierText.setText(`✨ Multiplier: ${this.formatNumber(this.multiplier)}x`);
        this.prestigeText.setText(`🌟 Prestige: ${this.prestige}`);
    }

    private loadGameData(): void {
        // Load saved game data from localStorage
        const savedData = localStorage.getItem('duckHeistSave');
        if (savedData) {
            const data = JSON.parse(savedData);
            this.playerMoney = data.money || 100;
            this.ducksOwned = data.ducks || 1;
            this.ducksStolen = data.stolen || 0;
            this.moneyPerSecond = data.mps || 1;
            this.stealPower = data.stealPower || 1;
            this.autoStealRate = data.autoStealRate || 0;
            this.duckCapacity = data.capacity || 10;
            this.multiplier = data.multiplier || 1;
            this.prestige = data.prestige || 0;

            this.createDucks();
            this.updateUI();
        }
    }

    private saveGameData(): void {
        const saveData = {
            money: this.playerMoney,
            ducks: this.ducksOwned,
            stolen: this.ducksStolen,
            mps: this.moneyPerSecond,
            stealPower: this.stealPower,
            autoStealRate: this.autoStealRate,
            capacity: this.duckCapacity,
            multiplier: this.multiplier,
            prestige: this.prestige,
            timestamp: Date.now()
        };

        localStorage.setItem('duckHeistSave', JSON.stringify(saveData));
    }

    update(time: number): void {
        // Auto-save every 30 seconds
        if (time - this.lastUpdateTime > 30000) {
            this.saveGameData();
            this.lastUpdateTime = time;
        }

        // Update duck animations
        this.duckSprites.forEach((duck, index) => {
            // Gentle bobbing motion
            duck.setAngle(Math.sin(time * 0.001 + index) * 2);
        });
    }
}
