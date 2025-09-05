import { Scene } from 'phaser';
import { BaseScene } from '../scenes/BaseScene';
import { MiniGameType } from '../types/MiniGameType';
import { MiniGameManager } from '../managers/MiniGameManager';

export class Safe extends Phaser.GameObjects.Sprite {
    private lockPicked: boolean = false;
    private interactionZone: Phaser.GameObjects.Zone;
    private prompt?: Phaser.GameObjects.Text;
    private difficulty: number;

    constructor(scene: Scene, x: number, y: number, difficulty: number = 5) {
        super(scene, x, y, 'safe');
        scene.add.existing(this);
        this.difficulty = difficulty;

        // Create interaction zone
        this.interactionZone = scene.add.zone(x, y, 50, 50);
        scene.physics.add.existing(this.interactionZone, true);

        // Set up interaction prompt
        this.createPrompt();
        this.hidePrompt();

        // Watch for player overlap
        this.scene.events.on('update', this.checkPlayerOverlap, this);
    }

    private createPrompt(): void {
        this.prompt = this.scene.add.text(
            this.x, 
            this.y - 40,
            'Press SPACE to pick lock',
            { fontSize: '14px', color: '#ffffff', backgroundColor: '#000000' }
        );
        this.prompt.setOrigin(0.5);
        this.prompt.setPadding(5);
    }

    private showPrompt(): void {
        this.prompt?.setVisible(true);
    }

    private hidePrompt(): void {
        this.prompt?.setVisible(false);
    }

    private checkPlayerOverlap(): void {
        if (this.lockPicked) return;

        const player = this.scene.children.getByName('player') as Phaser.Physics.Arcade.Sprite;
        if (!player) return;

        const bounds = this.interactionZone.getBounds();
        const playerBounds = player.getBounds();

        if (Phaser.Geom.Intersects.RectangleToRectangle(bounds, playerBounds)) {
            this.showPrompt();
            
            // Check for space key press
            const spaceKey = this.scene.input.keyboard?.addKey('SPACE');
            if (spaceKey?.isDown) {
                this.startLockPicking();
            }
        } else {
            this.hidePrompt();
        }
    }

    private startLockPicking(): void {
        const parentScene = this.scene as BaseScene;
        const miniGameManager = new MiniGameManager(this.scene);

        miniGameManager.startMiniGame({
            type: MiniGameType.LOCK_PICKING,
            difficulty: this.difficulty,
            timeLimit: 10000
        });
        
        // Listen for game end
        const gameEndCheck = () => {
            if (!miniGameManager.isGameActive()) {
                const result = miniGameManager.endCurrentGame();
                if (result?.success) {
                    this.lockPicked = true;
                    this.hidePrompt();
                    this.emit('unlocked');
                } else {
                    this.emit('failed');
                }
                this.scene.events.off('update', gameEndCheck);
            }
        };
        
        this.scene.events.on('update', gameEndCheck);
    }

    destroy(): void {
        this.scene.events.off('update', this.checkPlayerOverlap, this);
        this.prompt?.destroy();
        this.interactionZone.destroy();
        super.destroy();
    }
}
