export interface Team {
    id: string;
    name: string;
    players: string[];
    score: number;
    color: string;
}

export class TeamSystem {
    private teams: Map<string, Team> = new Map();
    private playerTeams: Map<string, string> = new Map();

    createTeam(teamId: string, name: string, color: string): Team {
        const team: Team = {
            id: teamId,
            name,
            players: [],
            score: 0,
            color
        };
        this.teams.set(teamId, team);
        return team;
    }

    addPlayerToTeam(playerId: string, teamId: string): boolean {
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

    removePlayerFromTeam(playerId: string): void {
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

    getPlayerTeam(playerId: string): Team | undefined {
        const teamId = this.playerTeams.get(playerId);
        return teamId ? this.teams.get(teamId) : undefined;
    }

    updateTeamScore(teamId: string, points: number): void {
        const team = this.teams.get(teamId);
        if (team) {
            team.score += points;
        }
    }

    getTeamScores(): { teamId: string; score: number; name: string; color: string; players: string[] }[] {
        return Array.from(this.teams.values()).map(team => ({
            teamId: team.id,
            score: team.score,
            name: team.name,
            color: team.color,
            players: team.players
        }));
    }

    areTeammates(player1Id: string, player2Id: string): boolean {
        const team1Id = this.playerTeams.get(player1Id);
        const team2Id = this.playerTeams.get(player2Id);
        return team1Id !== undefined && team1Id === team2Id;
    }
}
