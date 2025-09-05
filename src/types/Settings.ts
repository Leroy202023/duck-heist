export interface Settings {
    music: number;
    sfx: number;
    masterVolume: number;
    ambientVolume: number;
    difficulty: string;
    autoSave: boolean;
    tutorialHints: boolean;
    screenShake: boolean;
    fullscreen: boolean;
    vsync: boolean;
    pixelArt: boolean;
    particleQuality: 'low' | 'medium' | 'high';
    tutorialCompleted: boolean;
}
