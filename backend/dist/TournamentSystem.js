"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TournamentSystem = exports.MatchStatus = exports.RoundStatus = exports.TournamentStatus = void 0;
var TournamentStatus;
(function (TournamentStatus) {
    TournamentStatus["REGISTRATION"] = "REGISTRATION";
    TournamentStatus["IN_PROGRESS"] = "IN_PROGRESS";
    TournamentStatus["COMPLETED"] = "COMPLETED";
    TournamentStatus["CANCELLED"] = "CANCELLED";
})(TournamentStatus || (exports.TournamentStatus = TournamentStatus = {}));
var RoundStatus;
(function (RoundStatus) {
    RoundStatus["PENDING"] = "PENDING";
    RoundStatus["IN_PROGRESS"] = "IN_PROGRESS";
    RoundStatus["COMPLETED"] = "COMPLETED";
})(RoundStatus || (exports.RoundStatus = RoundStatus = {}));
var MatchStatus;
(function (MatchStatus) {
    MatchStatus["PENDING"] = "PENDING";
    MatchStatus["IN_PROGRESS"] = "IN_PROGRESS";
    MatchStatus["COMPLETED"] = "COMPLETED";
    MatchStatus["CANCELLED"] = "CANCELLED";
})(MatchStatus || (exports.MatchStatus = MatchStatus = {}));
class TournamentSystem {
    constructor(gameState) {
        this.tournaments = new Map();
        this.gameState = gameState;
        this.startTournamentLoop();
    }
    createTournament(config) {
        const tournament = {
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
    registerPlayer(tournamentId, playerId) {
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
    startTournamentLoop() {
        setInterval(() => {
            this.updateTournaments();
        }, 60000); // Check every minute
    }
    updateTournaments() {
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
    startTournament(tournament) {
        if (tournament.participants.length < tournament.rules.minPlayers) {
            tournament.status = TournamentStatus.CANCELLED;
            this.notifyParticipants(tournament, 'Tournament cancelled due to insufficient players');
            return;
        }
        tournament.status = TournamentStatus.IN_PROGRESS;
        this.createTournamentRounds(tournament);
        this.notifyParticipants(tournament, 'Tournament has started');
    }
    createTournamentRounds(tournament) {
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
    createSingleEliminationRounds(tournament) {
        let remainingPlayers = [...tournament.participants];
        let roundNumber = 1;
        while (remainingPlayers.length > 1) {
            const matches = [];
            const roundPlayers = [...remainingPlayers];
            // Create matches for this round
            while (roundPlayers.length >= 2) {
                const player1 = roundPlayers.pop();
                const player2 = roundPlayers.pop();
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
    createDoubleEliminationRounds(tournament) {
        // Implementation similar to single elimination but with losers bracket
        // For brevity, core logic omitted
    }
    createRoundRobinRounds(tournament) {
        // Implementation for round robin format
        // For brevity, core logic omitted
    }
    updateTournamentProgress(tournament) {
        const now = Date.now();
        for (const round of tournament.rounds) {
            if (round.status === RoundStatus.COMPLETED)
                continue;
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
    startRoundMatches(round) {
        for (const match of round.matches) {
            if (match.status === MatchStatus.PENDING) {
                this.startMatch(match);
            }
        }
    }
    startMatch(match) {
        match.status = MatchStatus.IN_PROGRESS;
        // Set up the game for the match
        this.setupMatchGame(match);
        // Notify players
        match.players.forEach(playerId => {
            this.notifyPlayer(playerId, 'matchStarting', { matchId: match.id });
        });
    }
    setupMatchGame(match) {
        // Create a new game instance for the match
        const gameConfig = {
            matchId: match.id,
            players: match.players,
            scoreToWin: this.getTournamentByMatch(match)?.rules.scoreToWin
        };
        // Set up game state for the match
        this.gameState.createMatchGame(gameConfig);
    }
    updateRoundMatches(round) {
        for (const match of round.matches) {
            if (match.status === MatchStatus.IN_PROGRESS) {
                this.updateMatchScores(match);
            }
        }
    }
    updateMatchScores(match) {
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
    getTournamentByMatch(match) {
        return Array.from(this.tournaments.values())
            .find(t => t.rounds.some(r => r.matches.some(m => m.id === match.id)));
    }
    completeRound(round, tournament) {
        round.status = RoundStatus.COMPLETED;
        // Process advancement to next round based on tournament format
        if (tournament.rules.roundFormat === 'singleElimination') {
            this.processSingleEliminationAdvancement(round, tournament);
        }
    }
    processSingleEliminationAdvancement(round, tournament) {
        const winners = round.matches
            .filter(match => match.winner)
            .map(match => match.winner);
        if (winners.length > 1) {
            const nextRoundIndex = tournament.rounds.findIndex(r => r.id === round.id) + 1;
            if (nextRoundIndex < tournament.rounds.length) {
                this.setupNextRoundMatches(winners, tournament.rounds[nextRoundIndex]);
            }
        }
        else if (winners.length === 1) {
            // Tournament complete, we have a winner
            this.completeTournament(tournament);
        }
    }
    setupNextRoundMatches(winners, nextRound) {
        // Pair winners for next round
        for (let i = 0; i < winners.length; i += 2) {
            const match = nextRound.matches[i / 2];
            match.players = [winners[i], winners[i + 1]];
        }
    }
    completeTournament(tournament) {
        tournament.status = TournamentStatus.COMPLETED;
        // Calculate final rankings
        const rankings = this.calculateTournamentRankings(tournament);
        // Award prizes
        this.awardTournamentPrizes(tournament, rankings);
        // Notify participants
        this.notifyTournamentResults(tournament, rankings);
    }
    calculateTournamentRankings(tournament) {
        // Implementation for calculating final rankings
        // Returns array of player IDs in order of their ranking
        return [];
    }
    awardTournamentPrizes(tournament, rankings) {
        tournament.prizes.forEach(prize => {
            const playerId = rankings[prize.rank - 1];
            if (playerId) {
                this.awardPrize(playerId, prize);
            }
        });
    }
    awardPrize(playerId, prize) {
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
    notifyParticipants(tournament, message) {
        tournament.participants.forEach(playerId => {
            this.notifyPlayer(playerId, 'tournamentUpdate', { message });
        });
    }
    notifyPlayer(playerId, event, data) {
        this.gameState.emitToPlayer(playerId, event, data);
    }
    notifyTournamentResults(tournament, rankings) {
        tournament.participants.forEach(playerId => {
            const rank = rankings.indexOf(playerId) + 1;
            this.notifyPlayer(playerId, 'tournamentComplete', {
                tournamentId: tournament.id,
                rank,
                rankings
            });
        });
    }
    onMatchComplete(match) {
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
exports.TournamentSystem = TournamentSystem;
