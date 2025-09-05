import { IntegratedTestSuite } from './IntegratedTestSuite';
import { formatTestResults } from './TestResultFormatter';

async function runTests() {
    console.log('Starting Duck Heist Game Test Suite...\n');

    const testSuite = new IntegratedTestSuite();
    const startTime = Date.now();

    try {
        const summary = await testSuite.runAllTests();
        const endTime = Date.now();

        console.log('\nTest Execution Complete!\n');
        console.log(formatTestResults(summary));

        // Exit with appropriate code
        process.exit(summary.failedTests > 0 ? 1 : 0);
    } catch (error) {
        console.error('Test execution failed:', error);
        process.exit(1);
    }
}

runTests().catch(error => {
    console.error('Fatal error during test execution:', error);
    process.exit(1);
});
