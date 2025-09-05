export class InputHandler {
    private scene: Phaser.Scene;
    private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
    private keys: { [key: string]: Phaser.Input.Keyboard.Key };

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.cursors = scene.input.keyboard!.createCursorKeys();
        
        // Initialize custom keys
        this.keys = {
            space: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
            shift: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
            esc: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ESC)
        };
    }

    public get movement(): { x: number; y: number } {
        const movement = { x: 0, y: 0 };

        if (this.cursors.left?.isDown) movement.x = -1;
        if (this.cursors.right?.isDown) movement.x = 1;
        if (this.cursors.up?.isDown) movement.y = -1;
        if (this.cursors.down?.isDown) movement.y = 1;

        return movement;
    }

    public isActionPressed(): boolean {
        return this.keys.space?.isDown || false;
    }

    public isStealthPressed(): boolean {
        return this.keys.shift?.isDown || false;
    }

    public isPausePressed(): boolean {
        return Phaser.Input.Keyboard.JustDown(this.keys.esc);
    }

    public destroy(): void {
        // Clean up any event listeners or resources
        Object.values(this.keys).forEach(key => key.destroy());
    }
}
