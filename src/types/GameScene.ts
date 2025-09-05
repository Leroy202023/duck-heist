import { NPCManager } from '../managers/NPCManager';
import { PowerUpManager } from '../managers/PowerUpManager';
import { Player } from '../entities/Player';
import { MiniGameResult } from '../minigames/MiniGame';

export interface GameScene extends Phaser.Scene {
    npcManager: NPCManager;
    powerUpManager: PowerUpManager;
    player: Player;
    onMiniGameComplete(result: MiniGameResult): void;
}
