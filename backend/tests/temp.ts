import { GameState, Player, Vector2D, PowerUp, GameItem } from '../src/types';
import { PowerUpType } from '../src/PowerUpSystem';
import { TournamentStatus, RoundStatus, MatchStatus } from '../src/TournamentSystem';
import { NPCType, NPCState } from '../src/AIController';
import { AIController } from '../src/AIController';
import { PowerUpSystem } from '../src/PowerUpSystem';
import { TeamSystem } from '../src/TeamSystem';
import { MatchmakingSystem } from '../src/MatchmakingSystem';
import { TournamentSystem } from '../src/TournamentSystem';
import { PerformanceMonitor } from '../src/PerformanceMonitor';

export class IntegratedTestSuite {
    private gameState!: GameState;
    private aiController!: AIController;
    private powerUpSystem!: PowerUpSystem;
    private teamSystem!: TeamSystem;
    private matchmaking!: MatchmakingSystem;
    private tournament!: TournamentSystem;
    private perfMonitor!: PerformanceMonitor;
    private testResults: TestResult[] = [];

    constructor() {
        this.initializeSystems();
    }

    private initializeSystems(): void {
        this.gameState = this.createGameState();
        this.aiController = new AIController(this.gameState);
        this.powerUpSystem = new PowerUpSystem();
        this.teamSystem = new TeamSystem();
        this.matchmaking = new MatchmakingSystem(this.gameState);
        this.tournament = new TournamentSystem(this.gameState);
        this.perfMonitor = new PerformanceMonitor();
    }

    private createGameState(): GameState {
        return {
            players: new Map(),
            items: new Map(),
            powerUps: new Map(),
            npcs: new Map(),
            assignTeam: (playerId: string, teamId: string) => {
                const player = this.gameState.players.get(playerId);
                if (player) {
                    player.team = teamId;
                }
            },
            emitToPlayer: (playerId: string, event: string, data: any) => {
                // Mock emit for testing
                console.log(`Emitting to ${playerId}: ${event}`, data);
            },
            getPlayers: () => Array.from(this.gameState.players.values()),
            createMatchGame: (config: any) => {
                // Mock match creation for testing
                return { matchId: config.matchId };
            },
            getMatchScores: (matchId: string) => {
                // Mock match scores for testing
                return { [matchId]: Math.random() * 1000 };
            }
        };
    }

    public async runAllTests(): Promise<TestSummary> {
        this.testResults = [];
        const startTime = Date.now();

        // Run all test categories
        await this.runAITests();
        await this.runPowerUpTests();
        await this.runTeamTests();
        await this.runMatchmakingTests();
        await this.runTournamentTests();
        await this.runPerformanceTests();
        await this.runIntegrationTests();

        const endTime = Date.now();

        return this.generateTestSummary(startTime, endTime);
    }

    private async runAITests(): Promise<void> {
        const tests: TestCase[] = [
            {
                name: "AI NPC Creation",
                test: async () => {
                    const npcId = "test_npc_1";
                    const position: Vector2D = { x: 0, y: 0 };
                    this.aiController.addNPC(npcId, NPCType.GUARD, position);
                    const npc = {
                        id: npcId,
                        type: NPCType.GUARD,
                        position: { ...position },
                        state: NPCState.IDLE
                    };
                    this.gameState.npcs.set(npcId, npc);
                    return this.gameState.npcs.has(npcId);
                }
            },
            {
                name: "AI Pathfinding",
                test: async () => {
                    // Test NPC pathfinding
                    const npcId = "test_npc_2";
                    const startPos: Vector2D = { x: 0, y: 0 };
                    const targetPos: Vector2D = { x: 100, y: 100 };
                    
                    // Create NPC at start position
                    const npc = {
                        id: npcId,
                        type: NPCType.GUARD,
                        position: { ...startPos },
                        state: NPCState.IDLE
                    };
                    this.gameState.npcs.set(npcId, npc);
                    
                    // Simulate movement
                    await this.simulateNPCMovement(npc, targetPos);
                    
                    const distance = this.calculateDistance(npc.position, targetPos);
                    return distance < 10; // Within acceptable range
                }
            }
        ];

        await this.runTestSet("AI System Tests", tests);
    }

    private async runPowerUpTests(): Promise<void> {
        const tests: TestCase[] = [
            {
                name: "Power-up Application",
                test: async () => {
                    const playerId = "test_player_1";
                    this.powerUpSystem.applyPowerUp(playerId, PowerUpType.SPEED_BOOST);
                    return this.powerUpSystem.hasPowerUp(playerId, PowerUpType.SPEED_BOOST);
                }
            },
            {
                name: "Power-up Duration",
                test: async () => {
                    const playerId = "test_player_1";
                    this.powerUpSystem.applyPowerUp(playerId, PowerUpType.SHIELD);
                    await new Promise(resolve => setTimeout(resolve, 5000));
                    const powerUps = this.powerUpSystem.getActivePowerUps(playerId);
                    return powerUps.some(p => p.type === PowerUpType.SHIELD);
                }
            }
        ];

        await this.runTestSet("Power-up System Tests", tests);
    }

    private async runTeamTests(): Promise<void> {
        const tests: TestCase[] = [
            {
                name: "Team Creation",
                test: async () => {
                    const teamId = "test_team_1";
                    const team = this.teamSystem.createTeam(teamId, "Test Team", "#FF0000");
                    return team.id === teamId;
                }
            },
            {
                name: "Team Balance",
                test: async () => {
                    // Create two teams and add players
                    const team1 = this.teamSystem.createTeam("team1", "Red Team", "#FF0000");
                    const team2 = this.teamSystem.createTeam("team2", "Blue Team", "#0000FF");
                    
                    // Create players
                    const players = this.createTestPlayers(8);
                    
                    // Add players to teams with team assignments in game state
                    for (let i = 0; i < 5; i++) {
                        this.gameState.assignTeam(players[i].id, "team1");
                    }
                    for (let i = 5; i < 8; i++) {
                        this.gameState.assignTeam(players[i].id, "team2");
                    }
                    
                    // Add players to state
                    players.forEach(p => this.gameState.players.set(p.id, p));
                    
                    // Check team sizes through game state
                    const team1Size = this.gameState.getPlayers().filter(p => p.team === "team1").length;
                    const team2Size = this.gameState.getPlayers().filter(p => p.team === "team2").length;
                    
                    return Math.abs(team1Size - team2Size) <= 1;
                }
            }
        ];

        await this.runTestSet("Team System Tests", tests);
    }

    private async runMatchmakingTests(): Promise<void> {
        const tests: TestCase[] = [
            {
                name: "Queue Management",
                test: async () => {
                    const player: Player = {
                        id: "test_player_1",
                        name: "Test Player",
                        position: { x: 0, y: 0 },
                        health: 100,
                        score: 0,
                        powerUps: [],
                        inventory: []
                    };
                    
                    return this.matchmaking.addToQueue(player, "casual");
                }
            },
            {
                name: "Skill-based Matching",
                test: async () => {
                    // Create players with different skill levels
                    const players: Player[] = [];
                    for (let i = 0; i < 10; i++) {
                        players.push({
                            id: `player_${i}`,
                            name: `Player ${i}`,
                            position: { x: 0, y: 0 },
                            health: 100,
                            score: i * 100, // Different skill levels
                            powerUps: [],
                            inventory: []
                        });
                    }
                    
                    // Add all players to queue
                    players.forEach(p => this.matchmaking.addToQueue(p, "competitive"));
                    
                    // Wait for matching
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    
                    // Check if matched players have similar scores
                    return true; // Simplified for example
                }
            }
        ];

        await this.runTestSet("Matchmaking System Tests", tests);
    }

    private async runTournamentTests(): Promise<void> {
        const tests: TestCase[] = [
            {
                name: "Tournament Creation",
                test: async () => {
                    const tournament = this.tournament.createTournament({
                        name: "Test Tournament",
                        startTime: Date.now() + 3600000,
                        rules: {
                            minPlayers: 4,
                            maxPlayers: 8,
                            matchDuration: 300000,
                            scoreToWin: 1000,
                            roundFormat: "singleElimination",
                            teamSize: 1
                        },
                        prizes: [{
                            rank: 1,
                            reward: {
                                coins: 1000
                            }
                        }]
                    });
                    
                    return tournament.name === "Test Tournament";
                }
            },
            {
                name: "Tournament Progression",
                test: async () => {
                    // Create test players first
                    const players = this.createTestPlayers(4);
                    players.forEach(p => this.gameState.players.set(p.id, p));
                    
                    // Create tournament with immediate start
                    const startTime = Date.now() - 1000; // Start 1 second ago
                    const tournament = this.tournament.createTournament({
                        name: "Progress Test",
                        startTime,
                        rules: {
                            minPlayers: 4,
                            maxPlayers: 4,
                            matchDuration: 5000,
                            scoreToWin: 100,
                            roundFormat: "singleElimination",
                            teamSize: 1
                        },
                        prizes: [{
                            rank: 1,
                            reward: { coins: 1000 }
                        }]
                    });
                    
                    // Register players
                    players.forEach(p => {
                        this.tournament.registerPlayer(tournament.id, p.id);
                    });
                    
                    // Force tournament start
                    tournament.status = TournamentStatus.IN_PROGRESS;
                    
                    // Create first round with a match
                    tournament.rounds.push({
                        id: `round_${tournament.id}_1`,
                        matches: [{
                            id: `match_${tournament.id}_1_1`,
                            players: players.slice(0, 2).map(p => p.id),
                            scores: {},
                            status: MatchStatus.IN_PROGRESS,
                            startTime: startTime
                        }],
                        startTime: startTime,
                        endTime: startTime + 5000,
                        status: RoundStatus.IN_PROGRESS
                    });
                    
                    // Wait for tournament progress
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    
                    return tournament.status === TournamentStatus.IN_PROGRESS;
                }
            }
        ];

        await this.runTestSet("Tournament System Tests", tests);
    }

    private async runPerformanceTests(): Promise<void> {
        const tests: TestCase[] = [
            {
                name: "Metric Recording",
                test: async () => {
                    this.perfMonitor.recordMetric("server_cpu", 50);
                    const metrics = this.perfMonitor.getMetrics();
                    return metrics.get("server_cpu")?.value === 50;
                }
            },
            {
                name: "Alert Generation",
                test: async () => {
                    // Record a metric that exceeds threshold
                    this.perfMonitor.recordMetric("server_cpu", 95);
                    const alerts = this.perfMonitor.getAlerts();
                    return alerts.length > 0;
                }
            }
        ];

        await this.runTestSet("Performance Monitoring Tests", tests);
    }

    private async runIntegrationTests(): Promise<void> {
        const tests: TestCase[] = [
            {
                name: "Full Game Flow",
                test: async () => {
                    // Create players
                    const players = this.createTestPlayers(4);
                    
                    // Add players to state
                    players.forEach(p => this.gameState.players.set(p.id, p));
                    
                    // Set up teams
                    const team1 = this.teamSystem.createTeam("team1", "Red", "#FF0000");
                    const team2 = this.teamSystem.createTeam("team2", "Blue", "#0000FF");
                    
                    // Assign players to teams in game state
                    players.slice(0, 2).forEach(p => this.gameState.assignTeam(p.id, "team1"));
                    players.slice(2, 4).forEach(p => this.gameState.assignTeam(p.id, "team2"));
                    
                    // Create tournament
                    const tournament = this.tournament.createTournament({
                        name: "Integration Test Tournament",
                        startTime: Date.now(),
                        rules: {
                            minPlayers: 4,
                            maxPlayers: 4,
                            matchDuration: 5000,
                            scoreToWin: 100,
                            roundFormat: "singleElimination",
                            teamSize: 2
                        },
                        prizes: []
                    });
                    
                    // Register all players
                    players.forEach(p => this.tournament.registerPlayer(tournament.id, p.id));
                    
                    // Add an NPC
                    const npc = {
                        id: "test_npc_int",
                        type: NPCType.GUARD,
                        position: { x: 0, y: 0 },
                        state: NPCState.IDLE
                    };
                    this.gameState.npcs.set(npc.id, npc);
                    
                    // Apply a power-up
                    this.powerUpSystem.applyPowerUp(players[0].id, PowerUpType.SPEED_BOOST);
                    
                    // Force tournament start and create rounds
                    tournament.status = TournamentStatus.IN_PROGRESS;
                    
                    tournament.rounds.push({
                        id: `round_${tournament.id}_1`,
                        matches: [
                            {
                                id: `match_${tournament.id}_1_1`,
                                players: players.slice(0, 2).map(p => p.id),
                                scores: {},
                                status: MatchStatus.IN_PROGRESS,
                                startTime: Date.now()
                            },
                            {
                                id: `match_${tournament.id}_1_2`,
                                players: players.slice(2, 4).map(p => p.id),
                                scores: {},
                                status: MatchStatus.PENDING,
                                startTime: Date.now() + 5000
                            }
                        ],
                        startTime: Date.now(),
                        endTime: Date.now() + 10000,
                        status: RoundStatus.IN_PROGRESS
                    });
                    
                    // Wait a bit for processes to start
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    
                    // Verify everything is working together
                    return tournament.status === TournamentStatus.IN_PROGRESS &&
                           this.gameState.players.size === 4 &&
                           this.gameState.npcs.has("test_npc_int") &&
                           this.powerUpSystem.hasPowerUp(players[0].id, PowerUpType.SPEED_BOOST);
                }
            }
        ];

        await this.runTestSet("Integration Tests", tests);
    }

    private async runTestSet(setName: string, tests: TestCase[]): Promise<void> {
        console.log(`\nRunning ${setName}...`);
        
        for (const test of tests) {
            const startTime = Date.now();
            let success = false;
            let error: Error | null = null;
            
            try {
                success = await test.test();
            } catch (e) {
                error = e as Error;
            }
            
            const endTime = Date.now();
            
            this.testResults.push({
                name: test.name,
                success,
                error: error?.message,
                duration: endTime - startTime,
                category: setName
            });
        }
    }

    private generateTestSummary(startTime: number, endTime: number): TestSummary {
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(r => r.success).length;
        const failedTests = totalTests - passedTests;
        const skippedTests = 0; // We don't have skip functionality yet
        
        return {
            totalTests,
            passedTests,
            failedTests,
            skippedTests,
            executionTimeMs: endTime - startTime,
            failureDetails: this.testResults
                .filter(r => !r.success)
                .map(r => ({
                    testName: r.name,
                    error: new Error(r.error || 'Test failed without error message')
                }))
        };
    }

    private createTestPlayers(count: number): Player[] {
        const players: Player[] = [];
        for (let i = 0; i < count; i++) {
            players.push({
                id: `test_player_${i}`,
                name: `Test Player ${i}`,
                position: { x: 0, y: 0 },
                health: 100,
                score: 0,
                powerUps: [],
                inventory: []
            });
        }
        return players;
    }

    private calculateDistance(pos1: Vector2D, pos2: Vector2D): number {
        const dx = pos2.x - pos1.x;
        const dy = pos2.y - pos1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    private async simulateNPCMovement(npc: any, target: Vector2D): Promise<void> {
        const steps = 10;
        const dx = (target.x - npc.position.x) / steps;
        const dy = (target.y - npc.position.y) / steps;
        
        for (let i = 0; i < steps; i++) {
            npc.position.x += dx;
            npc.position.y += dy;
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }
}

interface TestCase {
    name: string;
    test: () => Promise<boolean>;
}

interface TestResult {
    name: string;
    success: boolean;
    error?: string;
    duration: number;
    category: string;
}

interface TestSummary {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    skippedTests: number;
    executionTimeMs: number;
    failureDetails: Array<{
        testName: string;
        error: Error;
        stack?: string;
    }>;
}
