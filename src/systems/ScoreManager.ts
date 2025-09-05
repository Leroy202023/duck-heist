export interface LevelScore {
    timeBonus: number;
    stealthBonus: number;
    powerUpsBonus: number;
    detectionsCount: number;
    total: number;
}

export interface LevelStats {
    detections: number;
    powerUpsCollected: number;
    timeElapsed: number;
    stealthPercentage: number;
}

export class ScoreManager {
    private static readonly BASE_SCORE = 1000;
    private static readonly TIME_BONUS_MULTIPLIER = 10;
    private static readonly STEALTH_BONUS_MULTIPLIER = 500;
    private static readonly POWER_UP_BONUS = 100;
    private static readonly DETECTION_PENALTY = 200;

    public calculateScore(stats: LevelStats): LevelScore {
        // Calculate time bonus (faster completion = higher bonus)
        const timeBonus = Math.max(0, 
            ScoreManager.TIME_BONUS_MULTIPLIER * (300 - stats.timeElapsed)
        );

        // Calculate stealth bonus
        const stealthBonus = Math.floor(
            stats.stealthPercentage * ScoreManager.STEALTH_BONUS_MULTIPLIER
        );

        // Calculate power-ups bonus
        const powerUpsBonus = stats.powerUpsCollected * ScoreManager.POWER_UP_BONUS;

        // Calculate detection penalties
        const detectionPenalty = stats.detections * ScoreManager.DETECTION_PENALTY;

        // Calculate total score
        const total = Math.max(0,
            ScoreManager.BASE_SCORE +
            timeBonus +
            stealthBonus +
            powerUpsBonus -
            detectionPenalty
        );

        return {
            timeBonus,
            stealthBonus,
            powerUpsBonus,
            detectionsCount: stats.detections,
            total
        };
    }

    public getGrade(score: number): string {
        if (score >= 2500) return 'S';
        if (score >= 2000) return 'A';
        if (score >= 1500) return 'B';
        if (score >= 1000) return 'C';
        if (score >= 500) return 'D';
        return 'F';
    }

    public formatTime(seconds: number): string {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
}
