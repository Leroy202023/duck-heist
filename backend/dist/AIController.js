"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NPCState = exports.NPCType = exports.AIController = void 0;
class AIController {
    constructor(gameState) {
        this.npcs = new Map();
        this.updateInterval = 100; // ms
        this.gameState = gameState;
        this.startAILoop();
    }
    addNPC(id, type, position) {
        const npc = new AINPC(id, type, position);
        this.npcs.set(id, npc);
    }
    removeNPC(id) {
        this.npcs.delete(id);
    }
    startAILoop() {
        setInterval(() => {
            this.updateAllNPCs();
        }, this.updateInterval);
    }
    updateAllNPCs() {
        for (const npc of this.npcs.values()) {
            this.updateNPC(npc);
        }
    }
    updateNPC(npc) {
        switch (npc.type) {
            case NPCType.GUARD:
                this.updateGuard(npc);
                break;
            case NPCType.CIVILIAN:
                this.updateHelper(npc);
                break;
            case NPCType.SECURITY:
                this.updateGuard(npc);
                break;
        }
    }
    updateGuard(npc) {
        // Guard behavior: patrol area and chase nearby players
        const nearbyPlayers = this.findNearbyPlayers(npc.position, 200);
        if (nearbyPlayers.length > 0) {
            // Chase nearest player
            const nearest = nearbyPlayers[0];
            const direction = this.getDirectionToTarget(npc.position, nearest.position);
            npc.move(direction);
            npc.setState(NPCState.PURSUING);
        }
        else {
            // Patrol
            npc.updatePatrol();
        }
    }
    updateHelper(npc) {
        // Helper behavior: assist players and provide power-ups
        const nearbyPlayers = this.findNearbyPlayers(npc.position, 150);
        if (nearbyPlayers.length > 0) {
            // Offer assistance
            const player = nearbyPlayers[0];
            if (this.canProvideAssistance(player)) {
                this.providePowerUp(player);
                npc.setState(NPCState.HELPING);
            }
        }
        else {
            npc.wander();
        }
    }
    updateWanderer(npc) {
        // Wanderer behavior: move randomly and occasionally drop items
        if (Math.random() < 0.02) { // 2% chance per update
            this.dropItem(npc.position);
        }
        npc.wander();
    }
    findNearbyPlayers(position, radius) {
        // Find players within radius
        const players = [];
        for (const player of this.gameState.getPlayers()) {
            if (this.getDistance(position, player.position) <= radius) {
                players.push(player);
            }
        }
        return players;
    }
    getDistance(pos1, pos2) {
        const dx = pos2.x - pos1.x;
        const dy = pos2.y - pos1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    getDirectionToTarget(from, to) {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        return {
            x: dx / length,
            y: dy / length
        };
    }
    canProvideAssistance(player) {
        // Check if player needs assistance
        return !player.hasPowerUp && player.health < 100;
    }
    providePowerUp(player) {
        // Generate random power-up
        const powerUpTypes = ['SPEED', 'SHIELD', 'HEAL'];
        const randomType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
        this.gameState.addPowerUp(player.id, randomType);
    }
    dropItem(position) {
        // Drop a random item at position
        this.gameState.spawnItem({
            position,
            type: 'RANDOM',
            value: Math.floor(Math.random() * 100) + 50
        });
    }
}
exports.AIController = AIController;
var NPCType;
(function (NPCType) {
    NPCType["GUARD"] = "GUARD";
    NPCType["CIVILIAN"] = "CIVILIAN";
    NPCType["SECURITY"] = "SECURITY";
})(NPCType || (exports.NPCType = NPCType = {}));
var NPCState;
(function (NPCState) {
    NPCState["IDLE"] = "IDLE";
    NPCState["PATROLLING"] = "PATROLLING";
    NPCState["PURSUING"] = "PURSUING";
    NPCState["INVESTIGATING"] = "INVESTIGATING";
    NPCState["HELPING"] = "HELPING";
})(NPCState || (exports.NPCState = NPCState = {}));
class AINPC {
    constructor(id, type, position) {
        this.id = id;
        this.type = type;
        this.position = position;
        this.state = NPCState.IDLE;
        this.patrolPoints = [];
        this.currentPatrolIndex = 0;
        this.wanderAngle = 0;
        this.speed = 2;
        this.generatePatrolPoints();
    }
    setState(state) {
        this.state = state;
    }
    move(direction) {
        this.position.x += direction.x * this.speed;
        this.position.y += direction.y * this.speed;
    }
    updatePatrol() {
        if (this.patrolPoints.length === 0)
            return;
        const target = this.patrolPoints[this.currentPatrolIndex];
        const direction = this.getDirectionToTarget(target);
        this.move(direction);
        if (this.hasReachedPoint(target)) {
            this.currentPatrolIndex = (this.currentPatrolIndex + 1) % this.patrolPoints.length;
        }
    }
    wander() {
        // Update wander angle slightly
        this.wanderAngle += (Math.random() - 0.5) * 0.5;
        // Move in the current wander direction
        this.move({
            x: Math.cos(this.wanderAngle),
            y: Math.sin(this.wanderAngle)
        });
    }
    generatePatrolPoints() {
        // Generate random patrol points in a circle around spawn position
        const numPoints = 4 + Math.floor(Math.random() * 4);
        for (let i = 0; i < numPoints; i++) {
            const angle = (i / numPoints) * Math.PI * 2;
            const radius = 100 + Math.random() * 100;
            this.patrolPoints.push({
                x: this.position.x + Math.cos(angle) * radius,
                y: this.position.y + Math.sin(angle) * radius
            });
        }
    }
    getDirectionToTarget(target) {
        const dx = target.x - this.position.x;
        const dy = target.y - this.position.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        return {
            x: dx / length,
            y: dy / length
        };
    }
    hasReachedPoint(target) {
        const distance = Math.sqrt(Math.pow(target.x - this.position.x, 2) +
            Math.pow(target.y - this.position.y, 2));
        return distance < 5;
    }
}
