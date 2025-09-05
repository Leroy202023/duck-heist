export interface GameAssets {
    images: {
        [key: string]: string;
    };
    spritesheets: {
        [key: string]: {
            path: string;
            frameWidth: number;
            frameHeight: number;
        };
    };
    audio: {
        [key: string]: string;
    };
}

export const gameAssets: GameAssets = {
    images: {
        'player': 'assets/sprites/player/duck_placeholder.png',
        'background': 'assets/sprites/environment/background.png'
    },
    spritesheets: {
        'duck': {
            path: 'assets/sprites/player/duck_spritesheet.png',
            frameWidth: 32,
            frameHeight: 32
        }
    },
    audio: {
        'quack': 'assets/audio/sfx/quack.mp3',
        'background_music': 'assets/audio/music/theme.mp3'
    }
};
