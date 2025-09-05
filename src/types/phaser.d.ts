declare namespace Phaser.Sound {
    interface BaseSound {
        key: string;
        play(config?: any): this;
        stop(): this;
        pause(): this;
        resume(): this;
        volume: number;
        duration: number;
        isPlaying: boolean;
        isPaused: boolean;
        totalDuration: number;
        destroy(): void;
    }
}
