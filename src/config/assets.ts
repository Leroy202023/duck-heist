// Tutorial scene assets
export const tutorialAssets = {
    images: {
        background: 'assets/backgrounds/tutorial_bg.png',
        highlight: 'assets/ui/tutorial_highlight.png',
        collectible: 'assets/items/collectible.png',
        alert: 'assets/ui/alert.png'
    },
    spritesheets: {
        duck: {
            key: 'duck',
            url: 'assets/characters/duck_spritesheet.png',
            frameConfig: {
                frameWidth: 64,
                frameHeight: 64,
                startFrame: 0,
                endFrame: 11
            }
        },
        guard: {
            key: 'guard',
            url: 'assets/characters/guard_spritesheet.png',
            frameConfig: {
                frameWidth: 64,
                frameHeight: 64,
                startFrame: 0,
                endFrame: 11
            }
        },
        powerUps: {
            speed: {
                key: 'powerup_speed',
                url: 'assets/items/powerup_speed.png',
                frameConfig: {
                    frameWidth: 32,
                    frameHeight: 32,
                    startFrame: 0,
                    endFrame: 7
                }
            },
            invisible: {
                key: 'powerup_invisible',
                url: 'assets/items/powerup_invisible.png',
                frameConfig: {
                    frameWidth: 32,
                    frameHeight: 32,
                    startFrame: 0,
                    endFrame: 7
                }
            },
            noiseReduction: {
                key: 'powerup_noise',
                url: 'assets/items/powerup_noise.png',
                frameConfig: {
                    frameWidth: 32,
                    frameHeight: 32,
                    startFrame: 0,
                    endFrame: 7
                }
            }
        }
    },
    audio: {
        effects: {
            footsteps: [
                'assets/audio/footstep1.mp3',
                'assets/audio/footstep2.mp3',
                'assets/audio/footstep3.mp3'
            ],
            collect: 'assets/audio/collect.mp3',
            alert: 'assets/audio/alert.mp3',
            powerup: 'assets/audio/powerup.mp3'
        },
        music: {
            tutorial: 'assets/audio/tutorial_music.mp3'
        }
    },
    particles: {
        collect: 'assets/particles/collect.png',
        powerUpSpeed: 'assets/particles/powerup_speed.png',
        powerUpInvisible: 'assets/particles/powerup_invisible.png',
        powerUpNoise: 'assets/particles/powerup_noise.png'
    }
};
