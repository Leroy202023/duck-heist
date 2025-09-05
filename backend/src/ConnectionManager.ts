import { Server, Socket } from 'socket.io';
import { GameState } from './GameState';

export class ConnectionManager {
    private io: Server;
    private gameState: GameState;
    private clientRooms: Map<string, string>;

    constructor(io: Server) {
        this.io = io;
        this.gameState = new GameState();
        this.clientRooms = new Map();

        this.setupSocketHandlers();
    }

    private setupSocketHandlers(): void {
        this.io.on('connection', (socket: Socket) => {
            console.log(`Client connected: ${socket.id}`);

            socket.on('joinGame', (data: { username: string }) => {
                this.handleJoinGame(socket, data);
            });

            socket.on('playerMove', (data: { position: { x: number, y: number } }) => {
                this.handlePlayerMove(socket, data);
            });

            socket.on('collectItem', (data: { itemId: string }) => {
                this.handleCollectItem(socket, data);
            });

            socket.on('disconnect', () => {
                this.handleDisconnect(socket);
            });
        });
    }

    private handleJoinGame(socket: Socket, data: { username: string }): void {
        // Initialize player in game state
        this.gameState.addPlayer(socket.id, { x: 0, y: 0 });

        // Send current game state to new player
        socket.emit('gameState', this.gameState.getState());

        // Notify other players
        socket.broadcast.emit('playerJoined', {
            id: socket.id,
            username: data.username,
            position: { x: 0, y: 0 }
        });
    }

    private handlePlayerMove(socket: Socket, data: { position: { x: number, y: number } }): void {
        this.gameState.updatePlayerPosition(socket.id, data.position);
        
        // Broadcast movement to other players
        socket.broadcast.emit('playerMove', {
            id: socket.id,
            position: data.position
        });
    }

    private handleCollectItem(socket: Socket, data: { itemId: string }): void {
        const success = this.gameState.collectItem(socket.id, data.itemId);
        
        if (success) {
            // Broadcast item collection to all players
            this.io.emit('itemCollected', {
                playerId: socket.id,
                itemId: data.itemId
            });
        }
    }

    private handleDisconnect(socket: Socket): void {
        console.log(`Client disconnected: ${socket.id}`);
        
        // Remove player from game state
        this.gameState.removePlayer(socket.id);
        
        // Notify other players
        socket.broadcast.emit('playerLeft', socket.id);
    }

    // Utility method to broadcast game state to all clients
    private broadcastGameState(): void {
        this.io.emit('gameState', this.gameState.getState());
    }

    // Start periodic game state updates
    public startStateUpdates(interval: number = 100): void {
        setInterval(() => {
            this.broadcastGameState();
        }, interval);
    }
}
