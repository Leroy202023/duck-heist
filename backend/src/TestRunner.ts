import { GameState } from './types';
import { TestSuite } from './TestSuite';

export class TestRunner {
    private gameState: GameState;
    private testSuite: TestSuite;

    constructor() {
        // Initialize empty game state for testing
        this.gameState = {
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
            emitToPlayer: () => {},  // No-op for tests
            getPlayers: () => Array.from(this.gameState.players.values()),
            createMatchGame: () => ({ matchId: 'test' }),
            getMatchScores: () => ({})
        };
        this.testSuite = new TestSuite(this.gameState);
    }

    async runTests(): Promise<void> {
        console.log("Starting test suite...\n");
        const startTime = Date.now();

        try {
            const report = await this.testSuite.runAllTests();
            
            // Print test results
            console.log("\nTest Results:");
            console.log("=============");
            console.log(`Total Tests: ${report.totalTests}`);
            console.log(`Passed: ${report.passedTests}`);
            console.log(`Failed: ${report.failedTests}`);
            console.log("\nDetailed Results:");
            console.log("================");
            
            report.results.forEach(result => {
                const status = result.status === 'PASSED' 
                    ? '\x1b[32mPASSED\x1b[0m'  // Green
                    : '\x1b[31mFAILED\x1b[0m'; // Red
                
                console.log(`${result.name}: ${status} (${result.duration}ms)`);
                if (result.error) {
                    console.log(`  Error: ${result.error}`);
                }
            });

            const totalDuration = Date.now() - startTime;
            console.log(`\nTotal test duration: ${totalDuration}ms`);

            // If any tests failed, throw an error
            if (report.failedTests > 0) {
                throw new Error(`${report.failedTests} tests failed`);
            }
        } catch (error) {
            console.error("\nTest suite failed:", error instanceof Error ? error.message : String(error));
            process.exit(1);
        }
    }
}

// Run tests if this file is executed directly
if (require.main === module) {
    const runner = new TestRunner();
    runner.runTests().catch(error => {
        console.error("Test runner failed:", error);
        process.exit(1);
    });
}
