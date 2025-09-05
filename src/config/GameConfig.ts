export const GameConfig = {
    width: 800,
    height: 600,
    backgroundColor: '#000000',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    // Game settings
    player: {
        speed: 200,
        sprintSpeed: 300,
        sneakSpeed: 100,
        swimSpeed: 150,
        diveSpeed: 120,
        noiseRadius: {
            walking: 100,
            sprinting: 200,
            sneaking: 50,
            swimming: 75
        }
    },
    guard: {
        speed: 150,
        patrolSpeed: 100,
        chaseSpeed: 250,
        visionRange: 250,
        visionAngle: 60,
        alertDuration: 5000,
        searchDuration: 10000
    },
    stealth: {
        lightAffectsVisibility: true,
        noisePropagation: true,
        coverReducesVisibility: true
    },
    scoring: {
        timeBonus: {
            perfect: 2000,
            good: 1000,
            average: 500
        },
        stealthBonus: {
            noAlerts: 3000,
            fewAlerts: 1500,
            manyAlerts: 0
        },
        treasureValue: {
            small: 500,
            medium: 1000,
            large: 2000
        },
        penalties: {
            caught: -1000,
            alerted: -500,
            damaged: -200
        }
    }
};
