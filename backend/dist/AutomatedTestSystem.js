"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AutomatedTestSystem = void 0;
class AutomatedTestSystem {
    constructor(gameState) {
        this.testBots = new Map();
        this.testScenarios = [];
        this.testResults = [];
        this.gameState = gameState;
        this.initializeTestScenarios();
    }
    async runAllTests() {
        this.testResults = [];
        for (const scenario of this.testScenarios) {
            const result = await this.runTestScenario(scenario);
            this.testResults.push(result);
        }
        return this.testResults;
    }
    async runTestScenario(scenario) {
        const startTime = Date.now();
        const botCount = scenario.botCount || 4;
        // Setup test environment
        this.setupTestEnvironment(scenario);
        // Create test bots
        for (let i = 0; i < botCount; i++) {
            await this.createTestBot(scenario);
        }
        // Run the scenario
        let success = false;
        let error = null;
        try {
            await scenario.execute(this.testBots, this.gameState);
            success = true;
        }
        catch (e) {
            error = e;
        }
        // Cleanup
        this.cleanupTestEnvironment();
        return {
            scenarioName: scenario.name,
            success,
            error: error?.message,
            duration: Date.now() - startTime,
            timestamp: new Date().toISOString()
        };
    }
    setupTestEnvironment(scenario) {
        // Reset game state
        this.gameState.players.clear();
        this.gameState.items.clear();
        this.gameState.powerUps.clear();
        this.gameState.npcs.clear();
        // Set up test conditions
        if (scenario.setupEnvironment) {
            scenario.setupEnvironment(this.gameState);
        }
    }
    async createTestBot(scenario) {
        const bot = new TestBot(`bot_${Date.now()}_${Math.random()}`, this.gameState, scenario.botBehavior);
        this.testBots.set(bot.id, bot);
        await bot.initialize();
    }
    cleanupTestEnvironment() {
        // Stop all bots
        for (const bot of this.testBots.values()) {
            bot.cleanup();
        }
        this.testBots.clear();
    }
    initializeTestScenarios() {
        this.testScenarios = [
            {
                name: 'Basic Movement Test',
                botCount: 1,
                botBehavior: async (bot) => {
                    const positions = [];
                    for (let i = 0; i < 10; i++) {
                        await bot.moveTo({ x: Math.random() * 1000, y: Math.random() * 1000 });
                        positions.push({ ...bot.position });
                    }
                    return positions.length === 10;
                },
                execute: async (bots) => {
                    const bot = bots.values().next().value;
                    return bot.runBehavior();
                }
            },
            {
                name: 'Item Collection Test',
                setupEnvironment: (gameState) => {
                    // Add test items
                    for (let i = 0; i < 5; i++) {
                        gameState.items.set(`test_item_${i}`, {
                            id: `test_item_${i}`,
                            type: 'COIN',
                            position: { x: i * 100, y: i * 100 },
                            value: 100
                        });
                    }
                },
                botBehavior: async (bot) => {
                    let itemsCollected = 0;
                    const startTime = Date.now();
                    while (itemsCollected < 3 && Date.now() - startTime < 30000) {
                        const nearestItem = bot.findNearestItem();
                        if (nearestItem) {
                            await bot.moveTo(nearestItem.position);
                            if (bot.canCollectItem(nearestItem)) {
                                bot.collectItem(nearestItem);
                                itemsCollected++;
                            }
                        }
                        await bot.wait(100);
                    }
                    return itemsCollected >= 3;
                },
                execute: async (bots) => {
                    const promises = Array.from(bots.values()).map(bot => bot.runBehavior());
                    const results = await Promise.all(promises);
                    return results.every(result => result === true);
                }
            },
            {
                name: 'Team Coordination Test',
                botCount: 4,
                setupEnvironment: (gameState) => {
                    // Create two teams
                    const bots = Array.from(gameState.players.values());
                    bots.forEach((bot, index) => {
                        gameState.assignTeam(bot.id, index < 2 ? 'team1' : 'team2');
                    });
                },
                botBehavior: async (bot) => {
                    const teamMates = bot.findTeamMates();
                    let coordinated = false;
                    for (const mate of teamMates) {
                        // Try to stay near teammates
                        await bot.moveTo(mate.position);
                        const distance = bot.getDistanceTo(mate.position);
                        if (distance < 100) {
                            coordinated = true;
                            break;
                        }
                    }
                    return coordinated;
                },
                execute: async (bots) => {
                    const promises = Array.from(bots.values()).map(bot => bot.runBehavior());
                    const results = await Promise.all(promises);
                    return results.filter(r => r === true).length >= 2;
                }
            }
        ];
    }
    getTestReport() {
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(r => r.success).length;
        const failedTests = totalTests - passedTests;
        return {
            summary: {
                total: totalTests,
                passed: passedTests,
                failed: failedTests,
                passRate: totalTests > 0 ? (passedTests / totalTests) * 100 : 0
            },
            results: this.testResults,
            timestamp: new Date().toISOString()
        };
    }
}
exports.AutomatedTestSystem = AutomatedTestSystem;
class TestBot {
    constructor(id, gameState, behavior) {
        this.position = { x: 0, y: 0 };
        this.active = false;
        this.id = id;
        this.gameState = gameState;
        this.behavior = behavior;
    }
    async initialize() {
        this.active = true;
        this.position = { x: Math.random() * 1000, y: Math.random() * 1000 };
        // Add bot to game state
        this.gameState.players.set(this.id, {
            id: this.id,
            name: `TestBot_${this.id}`,
            position: this.position,
            health: 100,
            score: 0,
            powerUps: [],
            inventory: []
        });
    }
    async runBehavior() {
        return this.behavior(this);
    }
    async moveTo(target) {
        if (!this.active)
            return;
        const steps = 10;
        const dx = (target.x - this.position.x) / steps;
        const dy = (target.y - this.position.y) / steps;
        for (let i = 0; i < steps && this.active; i++) {
            this.position.x += dx;
            this.position.y += dy;
            // Update game state
            const player = this.gameState.players.get(this.id);
            if (player) {
                player.position = { ...this.position };
            }
            await this.wait(50);
        }
    }
    findNearestItem() {
        let nearest = null;
        let minDistance = Infinity;
        for (const item of this.gameState.items.values()) {
            const distance = this.getDistanceTo(item.position);
            if (distance < minDistance) {
                minDistance = distance;
                nearest = item;
            }
        }
        return nearest;
    }
    canCollectItem(item) {
        return this.getDistanceTo(item.position) < 30;
    }
    collectItem(item) {
        const player = this.gameState.players.get(this.id);
        if (player) {
            player.inventory.push(item);
            player.score += item.value;
            this.gameState.items.delete(item.id);
        }
    }
    findTeamMates() {
        const player = this.gameState.players.get(this.id);
        if (!player || !player.team)
            return [];
        return Array.from(this.gameState.players.values())
            .filter(p => p.id !== this.id && p.team === player.team);
    }
    getDistanceTo(target) {
        const dx = target.x - this.position.x;
        const dy = target.y - this.position.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    async wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    cleanup() {
        this.active = false;
        this.gameState.players.delete(this.id);
    }
}
