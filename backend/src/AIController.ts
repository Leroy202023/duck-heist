import { Vector2D } from './types';

export class AIController {
    private npcs: Map<string, AINPC> = new Map();
    private gameState: any;
    private updateInterval: number = 100; // ms

    constructor(gameState: any) {
        this.gameState = gameState;
        this.startAILoop();
    }

    addNPC(id: string, type: NPCType, position: Vector2D): void {
        const npc = new AINPC(id, type, position);
        this.npcs.set(id, npc);
    }

    removeNPC(id: string): void {
        this.npcs.delete(id);
    }

    private startAILoop(): void {
        setInterval(() => {
            this.update();
        }, this.updateInterval);
    }

    public update(): void {
        this.updateAllNPCs();
    }

    private updateAllNPCs(): void {
        for (const npc of this.npcs.values()) {
            this.updateNPC(npc);
        }
    }

    private updateNPC(npc: AINPC): void {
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

    private updateGuard(npc: AINPC): void {
        // Guard behavior: patrol area and chase nearby players
        const nearbyPlayers = this.findNearbyPlayers(npc.position, 200);
        
        if (nearbyPlayers.length > 0) {
            // Chase nearest player
            const nearest = nearbyPlayers[0];
            const direction = this.getDirectionToTarget(npc.position, nearest.position);
            npc.move(direction);
            npc.setState(NPCState.PURSUING);
        } else {
            // Patrol
            npc.updatePatrol();
        }
    }

    private updateHelper(npc: AINPC): void {
        // Helper behavior: assist players and provide power-ups
        const nearbyPlayers = this.findNearbyPlayers(npc.position, 150);
        
        if (nearbyPlayers.length > 0) {
            // Offer assistance
            const player = nearbyPlayers[0];
            if (this.canProvideAssistance(player)) {
                this.providePowerUp(player);
                npc.setState(NPCState.HELPING);
            }
        } else {
            npc.wander();
        }
    }

    private updateWanderer(npc: AINPC): void {
        // Wanderer behavior: move randomly and occasionally drop items
        if (Math.random() < 0.02) { // 2% chance per update
            this.dropItem(npc.position);
        }
        npc.wander();
    }

    private findNearbyPlayers(position: Vector2D, radius: number): any[] {
        // Find players within radius
        const players = [];
        for (const player of this.gameState.getPlayers()) {
            if (this.getDistance(position, player.position) <= radius) {
                players.push(player);
            }
        }
        return players;
    }

    private getDistance(pos1: Vector2D, pos2: Vector2D): number {
        const dx = pos2.x - pos1.x;
        const dy = pos2.y - pos1.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    private getDirectionToTarget(from: Vector2D, to: Vector2D): Vector2D {
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        return {
            x: dx / length,
            y: dy / length
        };
    }

    private canProvideAssistance(player: any): boolean {
        // Check if player needs assistance
        return !player.hasPowerUp && player.health < 100;
    }

    private providePowerUp(player: any): void {
        // Generate random power-up
        const powerUpTypes = ['SPEED', 'SHIELD', 'HEAL'];
        const randomType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
        this.gameState.addPowerUp(player.id, randomType);
    }

    private dropItem(position: Vector2D): void {
        // Drop a random item at position
        this.gameState.spawnItem({
            position,
            type: 'RANDOM',
            value: Math.floor(Math.random() * 100) + 50
        });
    }
}

export enum NPCType {
    GUARD = "GUARD",
    CIVILIAN = "CIVILIAN",
    SECURITY = "SECURITY"
}

export enum NPCState {
    IDLE = "IDLE",
    PATROLLING = "PATROLLING",
    PURSUING = "PURSUING",
    INVESTIGATING = "INVESTIGATING",
    HELPING = "HELPING"
}

class AINPC {
    private state: NPCState = NPCState.IDLE;
    private patrolPoints: Vector2D[] = [];
    private currentPatrolIndex: number = 0;
    private wanderAngle: number = 0;
    private speed: number = 2;

    constructor(
        public id: string,
        public type: NPCType,
        public position: Vector2D
    ) {
        this.generatePatrolPoints();
    }

    setState(state: NPCState): void {
        this.state = state;
    }

    move(direction: Vector2D): void {
        this.position.x += direction.x * this.speed;
        this.position.y += direction.y * this.speed;
    }

    updatePatrol(): void {
        if (this.patrolPoints.length === 0) return;

        const target = this.patrolPoints[this.currentPatrolIndex];
        const direction = this.getDirectionToTarget(target);
        this.move(direction);

        if (this.hasReachedPoint(target)) {
            this.currentPatrolIndex = (this.currentPatrolIndex + 1) % this.patrolPoints.length;
        }
    }

    wander(): void {
        // Update wander angle slightly
        this.wanderAngle += (Math.random() - 0.5) * 0.5;
        
        // Move in the current wander direction
        this.move({
            x: Math.cos(this.wanderAngle),
            y: Math.sin(this.wanderAngle)
        });
    }

    private generatePatrolPoints(): void {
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

    private getDirectionToTarget(target: Vector2D): Vector2D {
        const dx = target.x - this.position.x;
        const dy = target.y - this.position.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        return {
            x: dx / length,
            y: dy / length
        };
    }

    private hasReachedPoint(target: Vector2D): boolean {
        const distance = Math.sqrt(
            Math.pow(target.x - this.position.x, 2) +
            Math.pow(target.y - this.position.y, 2)
        );
        return distance < 5;
    }
}
