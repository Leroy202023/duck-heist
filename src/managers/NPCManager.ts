import { NPC, NPCState, NPCConfig } from '../entities/NPC';
import { DogNPC } from '../entities/DogNPC';
import { GuardNPC } from '../entities/GuardNPC';

interface NPCSpawnConfig {
    type: 'dog' | 'guard';
    x: number;
    y: number;
    hasFlashlight?: boolean;
}

export class NPCManager {
    private scene: Phaser.Scene;
    private npcs: Set<NPC> = new Set();
    private alertRadius: number = 300;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
    }

    public spawnNPC(config: NPCSpawnConfig): NPC {
        let npc: NPC;

        switch (config.type) {
            case 'dog':
                npc = new DogNPC(this.scene, config.x, config.y);
                break;
            case 'guard':
                npc = new GuardNPC(this.scene, config.x, config.y, config.hasFlashlight);
                break;
            default:
                throw new Error(`Unknown NPC type: ${config.type}`);
        }

        this.npcs.add(npc);
        return npc;
    }

    public spawnNPCs(configs: NPCSpawnConfig[]): void {
        configs.forEach(config => this.spawnNPC(config));
    }

    public alertNPCsInRadius(source: NPC, radius: number = this.alertRadius): void {
        this.npcs.forEach(npc => {
            if (npc === source) return;

            const distance = Phaser.Math.Distance.Between(
                source.x, source.y,
                npc.x, npc.y
            );

            if (distance <= radius) {
                // Alert the NPC and make it investigate the source's last known target position
                if (npc.getState() !== NPCState.ALERT && npc.getState() !== NPCState.CHASE) {
                    npc.setNPCState(NPCState.ALERT);
                }
            }
        });
    }

    public putAllNPCsToSleep(duration: number): void {
        this.npcs.forEach(npc => {
            npc.putToSleep(duration);
        });
    }

    public getNPCsInRadius(x: number, y: number, radius: number): NPC[] {
        return Array.from(this.npcs).filter(npc => {
            const distance = Phaser.Math.Distance.Between(x, y, npc.x, npc.y);
            return distance <= radius;
        });
    }

    public setTargetForAll(target: Phaser.GameObjects.Sprite): void {
        this.npcs.forEach(npc => {
            npc.setTarget(target);
        });
    }

    public update(time: number, delta: number): void {
        this.npcs.forEach(npc => {
            npc.update(time, delta);
        });
    }

    public clear(): void {
        this.npcs.forEach(npc => {
            npc.destroy();
        });
        this.npcs.clear();
    }

    public getActiveNPCs(): NPC[] {
        return Array.from(this.npcs);
    }

    public removeNPC(npc: NPC): void {
        this.npcs.delete(npc);
        npc.destroy();
    }

    public getNPCsByType<T extends NPC>(type: new (...args: any[]) => T): T[] {
        return Array.from(this.npcs).filter(npc => npc instanceof type) as T[];
    }

    public setAlertRadius(radius: number): void {
        this.alertRadius = radius;
    }
}
