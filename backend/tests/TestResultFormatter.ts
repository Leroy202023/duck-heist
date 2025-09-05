interface TestSummary {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    skippedTests: number;
    executionTimeMs: number;
    failureDetails: TestFailure[];
}

interface TestFailure {
    testName: string;
    error: Error;
    stack?: string;
}

export function formatTestResults(summary: TestSummary): string {
    const {totalTests, passedTests, failedTests, skippedTests, executionTimeMs, failureDetails} = summary;
    
    // Calculate pass rate percentage
    const passRate = ((passedTests / totalTests) * 100).toFixed(2);
    
    // Build the summary string
    let output = '\n=== Test Results Summary ===\n\n';
    output += `Total Tests: ${totalTests}\n`;
    output += `Passed: ${passedTests} (${passRate}%)\n`;
    output += `Failed: ${failedTests}\n`;
    output += `Skipped: ${skippedTests}\n`;
    output += `Total Time: ${(executionTimeMs / 1000).toFixed(2)}s\n`;
    
    // If there are failures, add details
    if (failedTests > 0) {
        output += '\n=== Failed Tests ===\n\n';
        failureDetails.forEach((failure, index) => {
            output += `${index + 1}. ${failure.testName}\n`;
            output += `   Error: ${failure.error.message}\n`;
            if (failure.stack) {
                output += `   Stack: ${failure.stack}\n`;
            }
            output += '\n';
        });
    }
    
    return output;
}
