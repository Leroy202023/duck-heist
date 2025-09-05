"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConnectionManager = void 0;
const GameState_1 = require("./GameState");
class ConnectionManager {
    constructor(io) {
        this.io = io;
        this.gameState = new GameState_1.GameState();
        this.clientRooms = new Map();
        this.setupSocketHandlers();
    }
    setupSocketHandlers() {
        this.io.on('connection', (socket) => {
            console.log(`Client connected: ${socket.id}`);
            socket.on('joinGame', (data) => {
                this.handleJoinGame(socket, data);
            });
            socket.on('playerMove', (data) => {
                this.handlePlayerMove(socket, data);
            });
            socket.on('collectItem', (data) => {
                this.handleCollectItem(socket, data);
            });
            socket.on('disconnect', () => {
                this.handleDisconnect(socket);
            });
        });
    }
    handleJoinGame(socket, data) {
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
    handlePlayerMove(socket, data) {
        this.gameState.updatePlayerPosition(socket.id, data.position);
        // Broadcast movement to other players
        socket.broadcast.emit('playerMove', {
            id: socket.id,
            position: data.position
        });
    }
    handleCollectItem(socket, data) {
        const success = this.gameState.collectItem(socket.id, data.itemId);
        if (success) {
            // Broadcast item collection to all players
            this.io.emit('itemCollected', {
                playerId: socket.id,
                itemId: data.itemId
            });
        }
    }
    handleDisconnect(socket) {
        console.log(`Client disconnected: ${socket.id}`);
        // Remove player from game state
        this.gameState.removePlayer(socket.id);
        // Notify other players
        socket.broadcast.emit('playerLeft', socket.id);
    }
    // Utility method to broadcast game state to all clients
    broadcastGameState() {
        this.io.emit('gameState', this.gameState.getState());
    }
    // Start periodic game state updates
    startStateUpdates(interval = 100) {
        setInterval(() => {
            this.broadcastGameState();
        }, interval);
    }
}
exports.ConnectionManager = ConnectionManager;
