import { Scene } from 'phaser';
import { SaveManager } from './SaveManager';

interface SoundConfig {
    key: string;
    volume?: number;
    loop?: boolean;
}

export class SoundManager {
    private scene: Scene;
    private saveManager: SaveManager;
    private musicVolume: number;
    private soundVolume: number;
    private currentMusic?: Phaser.Sound.WebAudioSound;
    private sounds: Map<string, Phaser.Sound.WebAudioSound> = new Map();

    constructor(scene: Scene) {
        this.scene = scene;
        this.saveManager = new SaveManager();
        const settings = this.saveManager.getSettings();
        this.musicVolume = settings.musicVolume;
        this.soundVolume = settings.soundVolume;
    }

    public playSound(config: SoundConfig): void {
        const { key, volume = 1, loop = false } = config;

        // Create new sound each time
        const sound = this.scene.sound.add(key, {
            volume: volume * this.soundVolume,
            loop
        }) as Phaser.Sound.WebAudioSound;

        // Play the sound
        sound.play();

        // Clean up when done
        sound.once('complete', () => {
            sound.destroy();
        });
    }

    public playMusic(key: string, fadeIn: boolean = true): void {
        // Stop current music if playing
        if (this.currentMusic && this.currentMusic.isPlaying) {
            this.stopMusic(true);
        }

        // Create and play new music
        const music = this.scene.sound.add(key, {
            volume: fadeIn ? 0 : this.musicVolume,
            loop: true
        }) as Phaser.Sound.WebAudioSound;

        this.currentMusic = music;
        music.play();

        // Fade in if requested
        if (fadeIn) {
            this.scene.tweens.add({
                targets: music,
                volume: this.musicVolume,
                duration: 1000,
                ease: 'Linear'
            });
        }
    }

    public stopMusic(fadeOut: boolean = true): void {
        if (!this.currentMusic) return;

        if (fadeOut) {
            this.scene.tweens.add({
                targets: this.currentMusic,
                volume: 0,
                duration: 1000,
                ease: 'Linear',
                onComplete: () => {
                    if (this.currentMusic) {
                        this.currentMusic.stop();
                        this.currentMusic = undefined;
                    }
                }
            });
        } else {
            this.currentMusic.stop();
            this.currentMusic = undefined;
        }
    }

    public pauseMusic(): void {
        if (this.currentMusic) {
            this.currentMusic.pause();
        }
    }

    public resumeMusic(): void {
        if (this.currentMusic) {
            this.currentMusic.resume();
        }
    }

    public setMusicVolume(volume: number): void {
        this.musicVolume = volume;
        if (this.currentMusic) {
            this.currentMusic.setVolume(volume);
        }
        this.saveManager.updateSettings({ musicVolume: volume });
    }

    public setSoundVolume(volume: number): void {
        this.soundVolume = volume;
        this.sounds.forEach(sound => {
            sound.setVolume(sound.volume * volume);
        });
        this.saveManager.updateSettings({ soundVolume: volume });
    }

    // Sound effect methods
    public playStepSound(): void {
        this.playSound({ 
            key: 'step', 
            volume: 0.3 * (Math.random() * 0.2 + 0.9) // Slight random variation
        });
    }

    public playAlertSound(): void {
        this.playSound({ key: 'alert', volume: 0.5 });
    }

    public playSuccessSound(): void {
        this.playSound({ key: 'success', volume: 0.7 });
    }

    public playFailSound(): void {
        this.playSound({ key: 'fail', volume: 0.7 });
    }

    public playCollectSound(): void {
        this.playSound({ key: 'collect', volume: 0.5 });
    }

    public destroy(): void {
        // Clean up sounds
        if (this.currentMusic) {
            this.currentMusic.destroy();
        }
        this.sounds.forEach(sound => sound.destroy());
        this.sounds.clear();
    }
}
