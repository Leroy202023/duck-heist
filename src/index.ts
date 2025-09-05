import { DuckHeist } from './core/game';

window.onload = () => {
    try {
        const game = new DuckHeist();

        // Handle browser errors
        window.onerror = (msg, url, line, col, error) => {
            console.error('Game Error:', { msg, url, line, col, error });
            return false;
        };

        // Handle promise rejections
        window.onunhandledrejection = (event) => {
            console.error('Unhandled Promise Rejection:', event.reason);
        };
    } catch (error) {
        console.error('Failed to initialize game:', error);
        const errorDiv = document.createElement('div');
        errorDiv.style.color = 'white';
        errorDiv.style.textAlign = 'center';
        errorDiv.style.marginTop = '2em';
        errorDiv.innerHTML = 'Failed to start the game. Please check the console for details.';
        document.body.appendChild(errorDiv);
    }
};
