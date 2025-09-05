import { Server, Socket } from 'socket.io';
import { AIController } from '../AIController';
import { PowerUpSystem } from '../PowerUpSystem';
import { TeamSystem } from '../TeamSystem';
import { MatchmakingSystem } from '../MatchmakingSystem';
import { TournamentSystem } from '../TournamentSystem';
import { PerformanceMonitor } from '../PerformanceMonitor';
import { GameState } from '../types';

export class GameServer {
  private gameState!: GameState;
  private aiController!: AIController;
  private powerUpSystem!: PowerUpSystem;
  private teamSystem!: TeamSystem;
  private matchmaking!: MatchmakingSystem;
  private tournament!: TournamentSystem;
  private perfMonitor!: PerformanceMonitor;
  private io: Server;

  constructor(io: Server) {
    this.io = io;
    this.initializeGameState();
    this.initializeSystems();
    this.setupSocketHandlers();
    this.startGameLoop();
  }

  private initializeGameState() {
    this.gameState = {
      players: new Map(),
      items: new Map(),
      powerUps: new Map(),
      npcs: new Map(),
      assignTeam: (playerId: string, teamId: string) => {
        const player = this.gameState.players.get(playerId);
        if (player) {
          player.team = teamId;
        }
      },
      emitToPlayer: (playerId: string, event: string, data: any) => {
        this.io.to(playerId).emit(event, data);
      },
      getPlayers: () => Array.from(this.gameState.players.values()),
      createMatchGame: (config: any) => {
        // Match creation logic
        return { matchId: config.matchId };
      },
      getMatchScores: (matchId: string) => {
        // Score tracking logic
        return {};
      }
    };
  }

  private initializeSystems() {
    this.aiController = new AIController(this.gameState);
    this.powerUpSystem = new PowerUpSystem();
    this.teamSystem = new TeamSystem();
    this.matchmaking = new MatchmakingSystem(this.gameState);
    this.tournament = new TournamentSystem(this.gameState);
    this.perfMonitor = new PerformanceMonitor();
  }

  private setupSocketHandlers() {
    this.io.on('connection', (socket: Socket) => {
      console.log('Player connected:', socket.id);

      // Player joins game
      socket.on('joinGame', (playerData: any) => {
        const player = {
          id: socket.id,
          name: playerData.name,
          position: { x: 0, y: 0 },
          health: 100,
          score: 0,
          powerUps: [],
          inventory: []
        };
        this.gameState.players.set(player.id, player);
        socket.emit('gameJoined', player);
        this.io.emit('playerList', this.gameState.getPlayers());
      });

      // Player movement
      socket.on('playerMove', (position: { x: number, y: number }) => {
        const player = this.gameState.players.get(socket.id);
        if (player) {
          player.position = position;
          socket.broadcast.emit('playerMoved', { id: socket.id, position });
        }
      });

      // Player action
      socket.on('playerAction', (action: string) => {
        const player = this.gameState.players.get(socket.id);
        if (player) {
          this.handlePlayerAction(player, action);
        }
      });

      // Player disconnects
      socket.on('disconnect', () => {
        console.log('Player disconnected:', socket.id);
        this.gameState.players.delete(socket.id);
        this.io.emit('playerList', this.gameState.getPlayers());
      });
    });
  }

  private handlePlayerAction(player: any, action: string) {
    switch (action) {
      case 'collectItem':
        // Handle item collection
        break;
      case 'usePowerUp':
        // Handle power-up usage
        break;
      case 'attack':
        // Handle player attack
        break;
    }
  }

  private startGameLoop() {
    const TICK_RATE = 60; // 60 times per second
    const TICK_INTERVAL = 1000 / TICK_RATE;

    setInterval(() => {
      this.updateGame();
    }, TICK_INTERVAL);
  }

  private updateGame() {
    // Update NPC behavior
    this.aiController.update();

    // Update power-ups
    this.powerUpSystem.update();

    // Tournament system updates itself via its own loop
    
    // Monitor performance
    this.perfMonitor.recordMetric('game_tick', Date.now());
  }
}
