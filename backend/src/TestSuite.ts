import { GameState, Player } from './types';
import { GameplayTests } from './GameplayTests';

export class TestSuite {
    private gameState: GameState;
    private gameplayTests: GameplayTests;

    constructor(gameState: GameState) {
        this.gameState = gameState;
        this.gameplayTests = new GameplayTests(gameState);
    }

    async runAllTests(): Promise<TestReport> {
        const report: TestReport = {
            totalTests: 0,
            passedTests: 0,
            failedTests: 0,
            results: []
        };

        // Create test players
        const player1 = this.createTestPlayer("TestPlayer1");
        const player2 = this.createTestPlayer("TestPlayer2");

        // Define test cases
        const testCases: TestCase[] = [
            {
                name: "Player Movement",
                run: () => this.gameplayTests.testMovement(player1)
            },
            {
                name: "Collision Detection",
                run: () => this.gameplayTests.testCollision(player1, player2)
            },
            {
                name: "Item Collection",
                run: () => this.gameplayTests.testItemCollection(player1)
            },
            {
                name: "Power-up System",
                run: () => this.gameplayTests.testPowerUps(player1)
            },
            {
                name: "Combat System",
                run: () => this.gameplayTests.testCombat(player1, player2)
            },
            {
                name: "Respawn System",
                run: () => this.gameplayTests.testRespawn(player1)
            },
            {
                name: "Environment Interaction",
                run: () => this.gameplayTests.testEnvironmentInteraction(player1)
            }
        ];

        // Run all tests
        for (const testCase of testCases) {
            report.totalTests++;
            
            try {
                console.log(`Running test: ${testCase.name}`);
                const startTime = Date.now();
                const passed = await testCase.run();
                const duration = Date.now() - startTime;

                if (passed) {
                    report.passedTests++;
                    report.results.push({
                        name: testCase.name,
                        status: "PASSED",
                        duration,
                        error: null
                    });
                } else {
                    report.failedTests++;
                    report.results.push({
                        name: testCase.name,
                        status: "FAILED",
                        duration,
                        error: "Test conditions not met"
                    });
                }
            } catch (error) {
                report.failedTests++;
                report.results.push({
                    name: testCase.name,
                    status: "ERROR",
                    duration: 0,
                    error: error instanceof Error ? error.message : String(error)
                });
            }
        }

        return report;
    }

    private createTestPlayer(name: string): Player {
        return {
            id: `test_${name.toLowerCase()}`,
            name: name,
            position: { x: 0, y: 0 },

            health: 100,
            score: 0,
            powerUps: [],
            inventory: []
        };
    }
}

interface TestCase {
    name: string;
    run: () => Promise<boolean>;
}

interface TestReport {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    results: TestResult[];
}

interface TestResult {
    name: string;
    status: "PASSED" | "FAILED" | "ERROR";
    duration: number;
    error: string | null;
}
