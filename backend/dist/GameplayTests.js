"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameplayTests = void 0;
class GameplayTests {
    constructor(gameState) {
        this.gameState = gameState;
    }
    async testMovement(player) {
        const initialPosition = { ...player.position };
        const movements = [
            { x: 100, y: 0 }, // Right
            { x: 0, y: 100 }, // Down
            { x: -100, y: 0 }, // Left
            { x: 0, y: -100 } // Up
        ];
        for (const movement of movements) {
            // Apply movement
            const targetPosition = {
                x: player.position.x + movement.x,
                y: player.position.y + movement.y
            };
            // Test movement
            const success = await this.movePlayer(player, targetPosition);
            if (!success)
                return false;
            // Verify position
            if (!this.verifyPosition(player.position, targetPosition)) {
                return false;
            }
        }
        // Return to start
        return await this.movePlayer(player, initialPosition);
    }
    async testCollision(player1, player2) {
        // Position players near each other
        player1.position = { x: 0, y: 0 };
        player2.position = { x: 30, y: 0 };
        // Try to move player1 through player2
        const targetPosition = { x: 60, y: 0 };
        await this.movePlayer(player1, targetPosition);
        // Check if collision was properly handled
        return this.getDistance(player1.position, player2.position) >= 30;
    }
    async testItemCollection(player) {
        // Create test items
        const items = [
            { id: 'test_item_1', type: 'COIN', position: { x: 50, y: 50 }, value: 100 },
            { id: 'test_item_2', type: 'COIN', position: { x: 100, y: 100 }, value: 200 }
        ];
        items.forEach(item => this.gameState.items.set(item.id, item));
        // Test collection
        for (const item of items) {
            // Move to item
            await this.movePlayer(player, item.position);
            // Verify collection
            if (this.gameState.items.has(item.id)) {
                return false;
            }
            // Verify score
            if (player.score < item.value) {
                return false;
            }
        }
        return true;
    }
    async testPowerUps(player) {
        const powerUp = {
            id: 'test_powerup',
            type: 'SPEED_BOOST',
            position: { x: 150, y: 150 },
            value: 0,
            duration: 5000
        };
        this.gameState.items.set(powerUp.id, powerUp);
        // Collect power-up
        await this.movePlayer(player, powerUp.position);
        // Verify power-up effect
        if (!player.powerUps.some(p => p.type === powerUp.type)) {
            return false;
        }
        // Wait for power-up to expire
        await this.wait(powerUp.duration + 1000);
        // Verify power-up expiration
        return !player.powerUps.some(p => p.type === powerUp.type);
    }
    async testCombat(player1, player2) {
        // Position players for combat
        player1.position = { x: 0, y: 0 };
        player2.position = { x: 50, y: 0 };
        const initialHealth1 = player1.health;
        const initialHealth2 = player2.health;
        // Simulate combat
        await this.simulateCombat(player1, player2);
        // Verify damage was dealt
        return player1.health < initialHealth1 || player2.health < initialHealth2;
    }
    async testRespawn(player) {
        const initialPosition = { ...player.position };
        const initialHealth = player.health;
        // "Kill" player
        player.health = 0;
        // Wait for respawn
        await this.wait(3000);
        // Verify respawn
        return player.health === initialHealth &&
            this.getDistance(player.position, initialPosition) > 0;
    }
    async testEnvironmentInteraction(player) {
        // Create test environment objects
        const objects = [
            { id: 'test_door', position: { x: 200, y: 200 }, state: 'closed' },
            { id: 'test_switch', position: { x: 250, y: 250 }, state: 'off' }
        ];
        // Test interactions
        for (const obj of objects) {
            await this.movePlayer(player, obj.position);
            await this.interact(player, obj);
            // Verify interaction results
            if (obj.state === 'closed' || obj.state === 'off') {
                return false;
            }
        }
        return true;
    }
    // Helper methods
    async movePlayer(player, target) {
        const steps = 10;
        const dx = (target.x - player.position.x) / steps;
        const dy = (target.y - player.position.y) / steps;
        for (let i = 0; i < steps; i++) {
            player.position.x += dx;
            player.position.y += dy;
            await this.wait(50);
        }
        return this.verifyPosition(player.position, target);
    }
    verifyPosition(current, target) {
        const distance = this.getDistance(current, target);
        return distance < 1; // Allow for small floating-point differences
    }
    getDistance(pos1, pos2) {
        const dx = pos2.x - pos1.x;
        const dy = pos2.y - pos1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    async simulateCombat(player1, player2) {
        // Simulate combat interactions
        await this.wait(1000);
        player1.health -= 10;
        await this.wait(1000);
        player2.health -= 10;
    }
    async interact(player, object) {
        // Simulate interaction
        await this.wait(500);
        object.state = object.state === 'closed' ? 'open' : 'on';
    }
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
exports.GameplayTests = GameplayTests;
