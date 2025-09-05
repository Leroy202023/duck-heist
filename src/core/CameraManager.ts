export class CameraManager {
    private scene: Phaser.Scene;
    private camera: Phaser.Cameras.Scene2D.Camera;
    private target?: Phaser.GameObjects.GameObject;
    private baseZoom: number = 2;
    private isShaking: boolean = false;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.camera = scene.cameras.main;
        this.setupCamera();
    }

    private setupCamera(): void {
        this.camera.setZoom(this.baseZoom);
        this.camera.roundPixels = true; // Prevent pixel bleeding
    }

    public follow(target: Phaser.GameObjects.GameObject): void {
        this.target = target;
        this.camera.startFollow(target, true);
    }

    public shake(duration: number = 100, intensity: number = 0.01): void {
        if (this.isShaking) return;

        this.isShaking = true;
        this.camera.shake(duration, intensity);
        
        this.scene.time.delayedCall(duration, () => {
            this.isShaking = false;
        });
    }

    public zoomTo(zoom: number, duration: number = 1000): void {
        this.camera.zoomTo(zoom, duration);
    }

    public resetZoom(duration: number = 1000): void {
        this.camera.zoomTo(this.baseZoom, duration);
    }

    public flash(duration: number = 100): void {
        this.camera.flash(duration);
    }

    public fade(duration: number = 1000): void {
        this.camera.fade(duration);
    }

    public fadeIn(duration: number = 1000): void {
        this.camera.fadeIn(duration);
    }

    public setBounds(x: number, y: number, width: number, height: number): void {
        this.camera.setBounds(x, y, width, height);
        this.scene.physics.world.setBounds(x, y, width, height);
    }

    public update(): void {
        // Add any per-frame camera updates here
    }
}
