export const gameConfig = {
    gameWidth: window.innerWidth,
    gameHeight: window.innerHeight,
    defaultWidth: 800,  // Base width for scaling calculations
    defaultHeight: 600, // Base height for scaling calculations
    physics: {
        gravity: 0,
        debug: process.env.NODE_ENV === 'development'
    },
    player: {
        speed: 200,
        sneakSpeed: 100,
        sprintSpeed: 300,
        swimSpeed: 150,
        diveSpeed: 120,
        noiseRadius: {
            walking: 100,
            sprinting: 200,
            sneaking: 50,
            swimming: 75
        },
        oxygen: {
            max: 100,
            drainRate: 15,
            regenRate: 30
        }
    },
    powerUps: {
        speedBoostDuration: 5000,
        stealthDuration: 8000,
        snoozeBombDuration: 3000
    }
};
