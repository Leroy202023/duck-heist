import { Scene } from 'phaser';

export class BootScene extends Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload(): void {
        console.log('BootScene: preload started');
        
        // Set background color
        this.cameras.main.setBackgroundColor('#000000');

        // No need to load assets here, they'll be handled in LoadingScene
        console.log('BootScene: preload completed');
    }

    create(): void {
        console.log('BootScene: create() called');

        // Set up mobile-responsive scaling
        this.setupMobileScaling();

        // Initialize game systems
        this.initializeGameSystems();

        // Handle orientation changes on mobile
        this.setupOrientationHandling();

        console.log('BootScene: transitioning to LoadingScene');
        // Go to loading scene
        this.scene.start('LoadingScene');
    }

    private setupMobileScaling(): void {
        const width = window.innerWidth;
        const height = window.innerHeight;

        // Set initial game size based on screen
        if (width < 600) {
            // Mobile portrait
            this.scale.setGameSize(400, 600);
        } else if (height < width) {
            // Landscape
            this.scale.setGameSize(800, 600);
        } else {
            // Desktop or tablet
            this.scale.setGameSize(800, 600);
        }

        this.scale.refresh();
    }

    private setupOrientationHandling(): void {
        // Handle orientation changes
        const handleOrientationChange = () => {
            setTimeout(() => {
                const width = window.innerWidth;
                const height = window.innerHeight;

                // Update game size on orientation change
                if (width < height) {
                    // Portrait
                    this.scale.setGameSize(Math.min(400, width), Math.min(600, height));
                } else {
                    // Landscape
                    this.scale.setGameSize(Math.min(800, width), Math.min(600, height));
                }

                this.scale.refresh();

                // Update physics bounds only if physics world exists
                if (this.physics?.world) {
                    this.physics.world.setBounds(0, 0, this.scale.width, this.scale.height);
                }
            }, 100);
        };

        // Listen for orientation changes
        window.addEventListener('orientationchange', handleOrientationChange);
        window.addEventListener('resize', handleOrientationChange);
    }

    private initializeGameSystems(): void {
        // Set up input
        this.input.keyboard?.addCapture([
            'UP',
            'DOWN',
            'LEFT',
            'RIGHT',
            'SPACE',
            'SHIFT',
            'ESC'
        ]);

        // Set up physics with dynamic bounds only if physics exists
        if (this.physics?.world) {
            const width = this.scale.width;
            const height = this.scale.height;
            this.physics.world.setBounds(0, 0, width, height);
        }

        // Enable gamepad if available
        if (this.input.gamepad) {
            this.input.gamepad.once('connected', (pad: Phaser.Input.Gamepad.Gamepad) => {
                console.log('Gamepad connected:', pad.id);
            });
        }

        // Set up sound settings
        this.sound.setVolume(0.7);

        // Mobile-specific input setup
        if (this.sys.game.device.os.android || this.sys.game.device.os.iOS) {
            // Disable context menu on mobile
            this.input.mouse?.disableContextMenu();

            // Set up touch prevention for better mobile experience
            this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
                if (pointer.wasTouch) {
                    // Prevent default touch behaviors
                    pointer.event.preventDefault();
                }
            });
        }
    }
}
