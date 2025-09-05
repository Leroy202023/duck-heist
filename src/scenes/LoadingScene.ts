export class LoadingScene extends Phaser.Scene {
    constructor() {
        super({ key: "LoadingScene" });
    }

    private loadSprites() {
        // Load a basic rectangle for the player (will be replaced with proper sprites later)
        const graphics = this.add.graphics();
        graphics.fillStyle(0x00ff00);
        graphics.fillRect(0, 0, 32, 32);
        const texture = graphics.generateTexture("duck", 32, 32);
        graphics.destroy();

        // Create particle texture
        const particleGraphics = this.add.graphics();
        particleGraphics.fillStyle(0xffffff);
        particleGraphics.fillCircle(8, 8, 8);
        const particleTexture = particleGraphics.generateTexture("particle", 16, 16);
        particleGraphics.destroy();
        
        // Create a high-quality lockpick sprite
        const lockpickGraphics = this.add.graphics();
        
        // Handle base
        lockpickGraphics.lineStyle(6, 0x999999);
        lockpickGraphics.beginPath();
        lockpickGraphics.moveTo(-15, 0);
        lockpickGraphics.lineTo(15, 0);
        lockpickGraphics.strokePath();
        
        // Shaft
        lockpickGraphics.lineStyle(4, 0xcccccc);
        lockpickGraphics.beginPath();
        lockpickGraphics.moveTo(0, 0);
        lockpickGraphics.lineTo(0, -60);
        lockpickGraphics.strokePath();
        
        // Metallic shine
        lockpickGraphics.lineStyle(2, 0xffffff, 0.5);
        lockpickGraphics.beginPath();
        lockpickGraphics.moveTo(0, 0);
        lockpickGraphics.lineTo(0, -60);
        lockpickGraphics.strokePath();
        
        // Generate high quality texture
        const lockpickTexture = lockpickGraphics.generateTexture("lockpick", 30, 70);
        lockpickGraphics.destroy();
    }

    private loadTilemaps() {
        // Using a basic tilemap for now
        const tilemapData = {
            width: 20,
            height: 15,
            tilewidth: 32,
            tileheight: 32,
            layers: [
                {
                    name: "Floor",
                    width: 20,
                    height: 15,
                    data: Array(300).fill(1)
                }
            ],
            tilesets: [{
                name: "tiles",
                firstgid: 1
            }]
        };
        this.cache.tilemap.add("map", { data: tilemapData, format: Phaser.Tilemaps.Formats.TILED_JSON });

        // Create a basic tileset texture
        const g = this.add.graphics();
        g.fillStyle(0x666666);
        g.fillRect(0, 0, 32, 32);
        g.lineStyle(1, 0x999999);
        g.strokeRect(0, 0, 32, 32);
        const tex = g.generateTexture("tiles", 32, 32);
        g.destroy();
    }

    private showError(message: string) {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        this.add.text(width / 2, height / 2, message, {
            fontFamily: "monospace",
            fontSize: "24px",
            color: "#ff0000",
            backgroundColor: "#000000",
            padding: { x: 20, y: 20 }
        }).setOrigin(0.5);

        // Add retry button
        const retryButton = this.add.text(width / 2, height / 2 + 100, "Click to Retry", {
            fontFamily: "monospace",
            fontSize: "20px",
            color: "#ffffff",
            backgroundColor: "#444444",
            padding: { x: 20, y: 10 }
        }).setOrigin(0.5).setInteractive();

        retryButton.on("pointerdown", () => {
            this.scene.restart();
        });
    }

    preload() {
        console.log("LoadingScene: preload started");
        let loadingText: Phaser.GameObjects.Text | null = null;
        let progressBar: Phaser.GameObjects.Graphics | null = null;
        let progressBox: Phaser.GameObjects.Graphics | null = null;
        let progressText: Phaser.GameObjects.Text | null = null;

        try {
            const width = this.cameras.main.width;
            const height = this.cameras.main.height;

            // Set background color
            this.cameras.main.setBackgroundColor("#000000");

            // Create loading text and progress bar
            loadingText = this.add.text(width / 2, height / 2 - 50, "Loading Duck Heist...", {
                fontFamily: "monospace",
                fontSize: "32px",
                color: "#ffffff"
            });
            loadingText.setOrigin(0.5);

            // Create loading bar and text
            progressBox = this.add.graphics();
            progressBox.fillStyle(0x222222, 0.8);
            progressBox.fillRect(width / 4, height / 2, width / 2, 30);

            progressBar = this.add.graphics();
            progressText = this.add.text(width / 2, height / 2 + 50, "0%", {
                fontFamily: "monospace",
                fontSize: "20px",
                color: "#ffffff"
            });
            progressText.setOrigin(0.5);

            // Show loading progress
            this.load.on("progress", (value: number) => {
                if (progressBar && progressText) {
                    progressBar.clear();
                    progressBar.fillStyle(0xffffff, 1);
                    progressBar.fillRect(width / 4 + 10, height / 2 + 5, (width / 2 - 20) * value, 20);
                    progressText.setText(Math.floor(value * 100) + "%");
                }
            });

            // Load basic assets
            this.loadSprites();
            this.loadTilemaps();

            let hasError = false;

            // Handle loading errors
            this.load.on("loaderror", (file: { key: string, url: string }) => {
                console.error(`Failed to load asset: ${file.key} (${file.url})`);
                hasError = true;
            });

            // When loading is complete
            this.load.on("complete", () => {
                try {
                    console.log("LoadingScene: loading complete, transitioning to TitleScene");
                    // Clean up loading UI
                    [loadingText, progressBar, progressBox, progressText].forEach(obj => obj?.destroy());

                    if (hasError) {
                        this.showError("Some assets failed to load.\nCheck console for details.");
                        return;
                    }

                    // Create basic animations for the player
                    this.anims.create({
                        key: "idle-down",
                        frames: [{ key: "duck", frame: 0 }],
                        frameRate: 10,
                        repeat: -1
                    });

                    this.anims.create({
                        key: "walk-down",
                        frames: [{ key: "duck", frame: 0 }],
                        frameRate: 10,
                        repeat: -1
                    });

                    // Start with the title screen
                    this.scene.start("TitleScene");
                } catch (error) {
                    console.error("Error in complete handler:", error);
                    this.showError("Failed to initialize game.\nCheck console for details.");
                }
            });
        } catch (error) {
            console.error("Error in preload:", error);
            // Clean up any created objects
            [loadingText, progressBar, progressBox, progressText].forEach(obj => obj?.destroy());
            this.showError("Failed to start loading.\nCheck console for details.");
        }
    }
}
