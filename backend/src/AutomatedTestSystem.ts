import { GameState, Player, Vector2D } from './types';

export class AutomatedTestSystem {
    private gameState: GameState;
    private testBots: Map<string, TestBot> = new Map();
    private testScenarios: TestScenario[] = [];
    private testResults: TestResult[] = [];

    constructor(gameState: GameState) {
        this.gameState = gameState;
        this.initializeTestScenarios();
    }

    public async runAllTests(): Promise<TestResult[]> {
        this.testResults = [];
        for (const scenario of this.testScenarios) {
            const result = await this.runTestScenario(scenario);
            this.testResults.push(result);
        }
        return this.testResults;
    }

    private async runTestScenario(scenario: TestScenario): Promise<TestResult> {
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
        let error: Error | null = null;
        
        try {
            await scenario.execute(this.testBots, this.gameState);
            success = true;
        } catch (e) {
            error = e as Error;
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

    private setupTestEnvironment(scenario: TestScenario): void {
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

    private async createTestBot(scenario: TestScenario): Promise<void> {
        const bot = new TestBot(
            `bot_${Date.now()}_${Math.random()}`,
            this.gameState,
            scenario.botBehavior
        );
        
        this.testBots.set(bot.id, bot);
        await bot.initialize();
    }

    private cleanupTestEnvironment(): void {
        // Stop all bots
        for (const bot of this.testBots.values()) {
            bot.cleanup();
        }
        this.testBots.clear();
    }

    private initializeTestScenarios(): void {
        this.testScenarios = [
            {
                name: 'Basic Movement Test',
                botCount: 1,
                botBehavior: async (bot) => {
                    const positions: Vector2D[] = [];
                    for (let i = 0; i < 10; i++) {
                        await bot.moveTo({ x: Math.random() * 1000, y: Math.random() * 1000 });
                        positions.push({ ...bot.position });
                    }
                    return positions.length === 10;
                },
                execute: async (bots) => {
                    const bot = bots.values().next().value;
                    if (!bot) {
                        throw new Error('No bot available for test execution');
                    }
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
                    // Teams will be assigned when bots are created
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

    public getTestReport(): TestReport {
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

class TestBot {
    public id: string;
    public position: Vector2D = { x: 0, y: 0 };
    private gameState: GameState;
    private behavior: BotBehavior;
    private active: boolean = false;

    constructor(id: string, gameState: GameState, behavior: BotBehavior) {
        this.id = id;
        this.gameState = gameState;
        this.behavior = behavior;
    }

    async initialize(): Promise<void> {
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

    async runBehavior(): Promise<boolean> {
        return this.behavior(this);
    }

    async moveTo(target: Vector2D): Promise<void> {
        if (!this.active) return;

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

    findNearestItem(): any {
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

    canCollectItem(item: any): boolean {
        return this.getDistanceTo(item.position) < 30;
    }

    collectItem(item: any): void {
        const player = this.gameState.players.get(this.id);
        if (player) {
            player.inventory.push(item);
            player.score += item.value;
            this.gameState.items.delete(item.id);
        }
    }

    findTeamMates(): Player[] {
        const player = this.gameState.players.get(this.id);
        if (!player || !player.team) return [];

        return Array.from(this.gameState.players.values())
            .filter(p => p.id !== this.id && p.team === player.team);
    }

    getDistanceTo(target: Vector2D): number {
        const dx = target.x - this.position.x;
        const dy = target.y - this.position.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    async wait(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    cleanup(): void {
        this.active = false;
        this.gameState.players.delete(this.id);
    }
}

interface TestScenario {
    name: string;
    botCount?: number;
    setupEnvironment?: (gameState: GameState) => void;
    botBehavior: BotBehavior;
    execute: (bots: Map<string, TestBot>, gameState: GameState) => Promise<boolean>;
}

interface TestResult {
    scenarioName: string;
    success: boolean;
    error?: string;
    duration: number;
    timestamp: string;
}

interface TestReport {
    summary: {
        total: number;
        passed: number;
        failed: number;
        passRate: number;
    };
    results: TestResult[];
    timestamp: string;
}

type BotBehavior = (bot: TestBot) => Promise<boolean>;
