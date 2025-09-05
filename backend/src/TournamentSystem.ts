import { GameState, Player } from './types';

interface Tournament {
    id: string;
    name: string;
    startTime: number;
    endTime: number;
    registrationDeadline: number;
    participants: string[];
    rounds: TournamentRound[];
    status: TournamentStatus;
    rules: TournamentRules;
    prizes: TournamentPrize[];
}

interface TournamentRound {
    id: string;
    matches: Match[];
    startTime: number;
    endTime: number;
    status: RoundStatus;
}

interface Match {
    id: string;
    players: string[];
    scores: { [playerId: string]: number };
    winner?: string;
    status: MatchStatus;
    startTime: number;
    endTime?: number;
}

interface TournamentRules {
    minPlayers: number;
    maxPlayers: number;
    matchDuration: number;
    scoreToWin: number;
    roundFormat: 'singleElimination' | 'doubleElimination' | 'roundRobin';
    teamSize: number;
}

interface TournamentPrize {
    rank: number;
    reward: {
        coins?: number;
        items?: string[];
        badges?: string[];
    };
}

export enum TournamentStatus {
    REGISTRATION = 'REGISTRATION',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED'
}

export enum RoundStatus {
    PENDING = 'PENDING',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED'
}

export enum MatchStatus {
    PENDING = 'PENDING',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED'
}

export class TournamentSystem {
    private tournaments: Map<string, Tournament> = new Map();
    private gameState: GameState;

    constructor(gameState: GameState) {
        this.gameState = gameState;
        this.startTournamentLoop();
    }

    public createTournament(config: {
        name: string;
        startTime: number;
        rules: TournamentRules;
        prizes: TournamentPrize[];
    }): Tournament {
        const tournament: Tournament = {
            id: `tournament_${Date.now()}`,
            name: config.name,
            startTime: config.startTime,
            endTime: config.startTime + (3600000 * 24), // 24 hours default duration
            registrationDeadline: config.startTime - 3600000, // 1 hour before start
            participants: [],
            rounds: [],
            status: TournamentStatus.REGISTRATION,
            rules: config.rules,
            prizes: config.prizes
        };

        this.tournaments.set(tournament.id, tournament);
        return tournament;
    }

    public registerPlayer(tournamentId: string, playerId: string): boolean {
        const tournament = this.tournaments.get(tournamentId);
        if (!tournament || tournament.status !== TournamentStatus.REGISTRATION) {
            return false;
        }

        if (tournament.participants.length >= tournament.rules.maxPlayers) {
            return false;
        }

        if (!tournament.participants.includes(playerId)) {
            tournament.participants.push(playerId);
        }

        return true;
    }

    private startTournamentLoop(): void {
        setInterval(() => {
            this.updateTournaments();
        }, 60000); // Check every minute
    }

    private updateTournaments(): void {
        const now = Date.now();

        for (const tournament of this.tournaments.values()) {
            switch (tournament.status) {
                case TournamentStatus.REGISTRATION:
                    if (now >= tournament.startTime) {
                        this.startTournament(tournament);
                    }
                    break;

                case TournamentStatus.IN_PROGRESS:
                    this.updateTournamentProgress(tournament);
                    if (now >= tournament.endTime) {
                        this.completeTournament(tournament);
                    }
                    break;
            }
        }
    }

    private startTournament(tournament: Tournament): void {
        if (tournament.participants.length < tournament.rules.minPlayers) {
            tournament.status = TournamentStatus.CANCELLED;
            this.notifyParticipants(tournament, 'Tournament cancelled due to insufficient players');
            return;
        }

        tournament.status = TournamentStatus.IN_PROGRESS;
        this.createTournamentRounds(tournament);
        this.notifyParticipants(tournament, 'Tournament has started');
    }

    private createTournamentRounds(tournament: Tournament): void {
        switch (tournament.rules.roundFormat) {
            case 'singleElimination':
                this.createSingleEliminationRounds(tournament);
                break;
            case 'doubleElimination':
                this.createDoubleEliminationRounds(tournament);
                break;
            case 'roundRobin':
                this.createRoundRobinRounds(tournament);
                break;
        }
    }

    private createSingleEliminationRounds(tournament: Tournament): void {
        let remainingPlayers = [...tournament.participants];
        let roundNumber = 1;

        while (remainingPlayers.length > 1) {
            const matches: Match[] = [];
            const roundPlayers = [...remainingPlayers];
            
            // Create matches for this round
            while (roundPlayers.length >= 2) {
                const player1 = roundPlayers.pop()!;
                const player2 = roundPlayers.pop()!;
                
                matches.push({
                    id: `match_${tournament.id}_${roundNumber}_${matches.length}`,
                    players: [player1, player2],
                    scores: {},
                    status: MatchStatus.PENDING,
                    startTime: tournament.startTime + (roundNumber - 1) * tournament.rules.matchDuration
                });
            }

            // Create the round
            tournament.rounds.push({
                id: `round_${tournament.id}_${roundNumber}`,
                matches,
                startTime: tournament.startTime + (roundNumber - 1) * tournament.rules.matchDuration,
                endTime: tournament.startTime + roundNumber * tournament.rules.matchDuration,
                status: RoundStatus.PENDING
            });

            // Prepare for next round
            remainingPlayers = roundPlayers;
            roundNumber++;
        }
    }

    private createDoubleEliminationRounds(tournament: Tournament): void {
        // Implementation similar to single elimination but with losers bracket
        // For brevity, core logic omitted
    }

    private createRoundRobinRounds(tournament: Tournament): void {
        // Implementation for round robin format
        // For brevity, core logic omitted
    }

    private updateTournamentProgress(tournament: Tournament): void {
        const now = Date.now();

        for (const round of tournament.rounds) {
            if (round.status === RoundStatus.COMPLETED) continue;

            if (now >= round.startTime && round.status === RoundStatus.PENDING) {
                round.status = RoundStatus.IN_PROGRESS;
                this.startRoundMatches(round);
            }

            if (round.status === RoundStatus.IN_PROGRESS) {
                this.updateRoundMatches(round);
            }

            if (now >= round.endTime && round.status === RoundStatus.IN_PROGRESS) {
                this.completeRound(round, tournament);
            }
        }
    }

    private startRoundMatches(round: TournamentRound): void {
        for (const match of round.matches) {
            if (match.status === MatchStatus.PENDING) {
                this.startMatch(match);
            }
        }
    }

    private startMatch(match: Match): void {
        match.status = MatchStatus.IN_PROGRESS;
        
        // Set up the game for the match
        this.setupMatchGame(match);
        
        // Notify players
        match.players.forEach(playerId => {
            this.notifyPlayer(playerId, 'matchStarting', { matchId: match.id });
        });
    }

    private setupMatchGame(match: Match): void {
        // Create a new game instance for the match
        const gameConfig = {
            matchId: match.id,
            players: match.players,
            scoreToWin: this.getTournamentByMatch(match)?.rules.scoreToWin
        };

        // Set up game state for the match
        this.gameState.createMatchGame(gameConfig);
    }

    private updateRoundMatches(round: TournamentRound): void {
        for (const match of round.matches) {
            if (match.status === MatchStatus.IN_PROGRESS) {
                this.updateMatchScores(match);
            }
        }
    }

    private updateMatchScores(match: Match): void {
        // Get current scores from game state
        const gameScores = this.gameState.getMatchScores(match.id);
        match.scores = gameScores;

        // Check for winner
        const scoreToWin = this.getTournamentByMatch(match)?.rules.scoreToWin;
        if (scoreToWin) {
            const winner = Object.entries(gameScores).find(([_, score]) => score >= scoreToWin);
            if (winner) {
                match.winner = winner[0];
                match.status = MatchStatus.COMPLETED;
                match.endTime = Date.now();
                this.onMatchComplete(match);
            }
        }
    }

    private getTournamentByMatch(match: Match): Tournament | undefined {
        return Array.from(this.tournaments.values())
            .find(t => t.rounds.some(r => r.matches.some(m => m.id === match.id)));
    }

    private completeRound(round: TournamentRound, tournament: Tournament): void {
        round.status = RoundStatus.COMPLETED;

        // Process advancement to next round based on tournament format
        if (tournament.rules.roundFormat === 'singleElimination') {
            this.processSingleEliminationAdvancement(round, tournament);
        }
    }

    private processSingleEliminationAdvancement(round: TournamentRound, tournament: Tournament): void {
        const winners = round.matches
            .filter(match => match.winner)
            .map(match => match.winner!);

        if (winners.length > 1) {
            const nextRoundIndex = tournament.rounds.findIndex(r => r.id === round.id) + 1;
            if (nextRoundIndex < tournament.rounds.length) {
                this.setupNextRoundMatches(winners, tournament.rounds[nextRoundIndex]);
            }
        } else if (winners.length === 1) {
            // Tournament complete, we have a winner
            this.completeTournament(tournament);
        }
    }

    private setupNextRoundMatches(winners: string[], nextRound: TournamentRound): void {
        // Pair winners for next round
        for (let i = 0; i < winners.length; i += 2) {
            const match = nextRound.matches[i / 2];
            match.players = [winners[i], winners[i + 1]];
        }
    }

    private completeTournament(tournament: Tournament): void {
        tournament.status = TournamentStatus.COMPLETED;
        
        // Calculate final rankings
        const rankings = this.calculateTournamentRankings(tournament);
        
        // Award prizes
        this.awardTournamentPrizes(tournament, rankings);
        
        // Notify participants
        this.notifyTournamentResults(tournament, rankings);
    }

    private calculateTournamentRankings(tournament: Tournament): string[] {
        // Implementation for calculating final rankings
        // Returns array of player IDs in order of their ranking
        return [];
    }

    private awardTournamentPrizes(tournament: Tournament, rankings: string[]): void {
        tournament.prizes.forEach(prize => {
            const playerId = rankings[prize.rank - 1];
            if (playerId) {
                this.awardPrize(playerId, prize);
            }
        });
    }

    private awardPrize(playerId: string, prize: TournamentPrize): void {
        const player = this.gameState.players.get(playerId);
        if (player) {
            if (prize.reward.coins) {
                player.score += prize.reward.coins;
            }
            if (prize.reward.items) {
                prize.reward.items.forEach(itemId => {
                    // Add items to player inventory
                });
            }
            if (prize.reward.badges) {
                // Award badges to player
            }
        }
    }

    private notifyParticipants(tournament: Tournament, message: string): void {
        tournament.participants.forEach(playerId => {
            this.notifyPlayer(playerId, 'tournamentUpdate', { message });
        });
    }

    private notifyPlayer(playerId: string, event: string, data: any): void {
        this.gameState.emitToPlayer(playerId, event, data);
    }

    private notifyTournamentResults(tournament: Tournament, rankings: string[]): void {
        tournament.participants.forEach(playerId => {
            const rank = rankings.indexOf(playerId) + 1;
            this.notifyPlayer(playerId, 'tournamentComplete', {
                tournamentId: tournament.id,
                rank,
                rankings
            });
        });
    }

    private onMatchComplete(match: Match): void {
        // Notify players about match completion
        match.players.forEach(playerId => {
            this.notifyPlayer(playerId, 'matchComplete', {
                matchId: match.id,
                winner: match.winner,
                scores: match.scores
            });
        });
    }
}
