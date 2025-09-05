"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeamSystem = void 0;
class TeamSystem {
    constructor() {
        this.teams = new Map();
        this.playerTeams = new Map();
    }
    createTeam(teamId, name, color) {
        const team = {
            id: teamId,
            name,
            players: [],
            score: 0,
            color
        };
        this.teams.set(teamId, team);
        return team;
    }
    addPlayerToTeam(playerId, teamId) {
        const team = this.teams.get(teamId);
        if (team) {
            // Remove player from current team if they're in one
            this.removePlayerFromTeam(playerId);
            team.players.push(playerId);
            this.playerTeams.set(playerId, teamId);
            return true;
        }
        return false;
    }
    removePlayerFromTeam(playerId) {
        const teamId = this.playerTeams.get(playerId);
        if (teamId) {
            const team = this.teams.get(teamId);
            if (team) {
                team.players = team.players.filter(id => id !== playerId);
                if (team.players.length === 0) {
                    this.teams.delete(teamId);
                }
            }
            this.playerTeams.delete(playerId);
        }
    }
    getPlayerTeam(playerId) {
        const teamId = this.playerTeams.get(playerId);
        return teamId ? this.teams.get(teamId) : undefined;
    }
    updateTeamScore(teamId, points) {
        const team = this.teams.get(teamId);
        if (team) {
            team.score += points;
        }
    }
    getTeamScores() {
        return Array.from(this.teams.values()).map(team => ({
            teamId: team.id,
            score: team.score,
            name: team.name,
            color: team.color
        }));
    }
    areTeammates(player1Id, player2Id) {
        const team1Id = this.playerTeams.get(player1Id);
        const team2Id = this.playerTeams.get(player2Id);
        return team1Id !== undefined && team1Id === team2Id;
    }
}
exports.TeamSystem = TeamSystem;
