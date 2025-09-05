interface SoundConfig {
    volume?: number;
    loop?: boolean;
    rate?: number;
}

export class SoundManager {
    private scene: Phaser.Scene;
    private sounds: Map<string, any>;
    private musicTracks: Map<string, any>;
    private currentMusic?: any;
    private isMuted: boolean = false;
    private masterVolume: number = 1;
    private musicVolume: number = 0.5;
    private sfxVolume: number = 0.8;

    constructor(scene: Phaser.Scene) {
        this.scene = scene;
        this.sounds = new Map();
        this.musicTracks = new Map();
        this.setupVolumeControls();
    }

    private setupVolumeControls(): void {
        // Load volume settings from local storage or use defaults
        this.masterVolume = parseFloat(localStorage.getItem('masterVolume') || '1');
        this.musicVolume = parseFloat(localStorage.getItem('musicVolume') || '0.5');
        this.sfxVolume = parseFloat(localStorage.getItem('sfxVolume') || '0.8');
        this.isMuted = localStorage.getItem('isMuted') === 'true';
    }

    public addSound(key: string, config?: SoundConfig): void {
        if (!this.sounds.has(key)) {
            const sound = this.scene.sound.add(key, {
                volume: config?.volume ?? this.sfxVolume,
                loop: config?.loop ?? false,
                rate: config?.rate ?? 1
            });
            this.sounds.set(key, sound);
        }
    }

    public addMusic(key: string, config?: SoundConfig): void {
        if (!this.musicTracks.has(key)) {
            const music = this.scene.sound.add(key, {
                volume: config?.volume ?? this.musicVolume,
                loop: config?.loop ?? true,
                rate: config?.rate ?? 1
            });
            this.musicTracks.set(key, music);
        }
    }

    public playSound(key: string, config?: SoundConfig): void {
        if (this.isMuted) return;

        const sound = this.sounds.get(key);
        if (sound) {
            sound.play({
                volume: (config?.volume ?? this.sfxVolume) * this.masterVolume,
                rate: config?.rate,
                loop: config?.loop
            });
        }
    }

    public playMusic(key: string, fadeIn: boolean = true): void {
        if (this.currentMusic?.key === key) return;

        const music = this.musicTracks.get(key);
        if (!music) return;

        // Stop current music if playing
        if (this.currentMusic) {
            if (fadeIn) {
                this.scene.tweens.add({
                    targets: this.currentMusic,
                    volume: 0,
                    duration: 1000,
                    onComplete: () => {
                        this.currentMusic?.stop();
                        this.startNewMusic(music, fadeIn);
                    }
                });
            } else {
                this.currentMusic.stop();
                this.startNewMusic(music, fadeIn);
            }
        } else {
            this.startNewMusic(music, fadeIn);
        }
    }

    private startNewMusic(music: any, fadeIn: boolean): void {
        if (this.isMuted) return;

        this.currentMusic = music;
        if (fadeIn) {
            music.volume = 0;
            music.play();
            this.scene.tweens.add({
                targets: music,
                volume: this.musicVolume * this.masterVolume,
                duration: 1000
            });
        } else {
            music.volume = this.musicVolume * this.masterVolume;
            music.play();
        }
    }

    public stopSound(key: string): void {
        const sound = this.sounds.get(key);
        if (sound) {
            sound.stop();
        }
    }

    public stopMusic(fadeOut: boolean = true): void {
        if (!this.currentMusic) return;

        if (fadeOut) {
            this.scene.tweens.add({
                targets: this.currentMusic,
                volume: 0,
                duration: 1000,
                onComplete: () => {
                    this.currentMusic?.stop();
                    this.currentMusic = undefined;
                }
            });
        } else {
            this.currentMusic.stop();
            this.currentMusic = undefined;
        }
    }

    public setMasterVolume(volume: number): void {
        this.masterVolume = Phaser.Math.Clamp(volume, 0, 1);
        localStorage.setItem('masterVolume', this.masterVolume.toString());
        this.updateAllVolumes();
    }

    public setMusicVolume(volume: number): void {
        this.musicVolume = Phaser.Math.Clamp(volume, 0, 1);
        localStorage.setItem('musicVolume', this.musicVolume.toString());
        this.updateAllVolumes();
    }

    public setSFXVolume(volume: number): void {
        this.sfxVolume = Phaser.Math.Clamp(volume, 0, 1);
        localStorage.setItem('sfxVolume', this.sfxVolume.toString());
        this.updateAllVolumes();
    }

    private updateAllVolumes(): void {
        // Update music volume
        if (this.currentMusic) {
            this.currentMusic.volume = this.musicVolume * this.masterVolume;
        }

        // Update sound effects volume
        this.sounds.forEach(sound => {
            sound.volume = this.sfxVolume * this.masterVolume;
        });
    }

    public toggleMute(): boolean {
        this.isMuted = !this.isMuted;
        localStorage.setItem('isMuted', this.isMuted.toString());

        if (this.isMuted) {
            this.scene.sound.pauseAll();
        } else {
            this.scene.sound.resumeAll();
        }

        return this.isMuted;
    }

    public destroy(): void {
        this.sounds.forEach(sound => sound.destroy());
        this.musicTracks.forEach(music => music.destroy());
        this.sounds.clear();
        this.musicTracks.clear();
        this.currentMusic = undefined;
    }
}
