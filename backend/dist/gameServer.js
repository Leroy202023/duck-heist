"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const socket_io_1 = require("socket.io");
const http_1 = require("http");
const express_1 = __importDefault(require("express"));
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: "*", // Configure this appropriately for production
        methods: ["GET", "POST"]
    }
});
const gameRooms = new Map();
io.on('connection', (socket) => {
    console.log(`Player connected: ${socket.id}`);
    socket.on('joinRoom', (roomId) => {
        let room = gameRooms.get(roomId);
        if (!room) {
            room = {
                id: roomId,
                players: new Map(),
                gameState: {}
            };
            gameRooms.set(roomId, room);
        }
        const playerState = {
            id: socket.id,
            position: { x: 0, y: 0 },
            lastUpdate: Date.now()
        };
        room.players.set(socket.id, playerState);
        socket.join(roomId);
        // Notify others in the room
        socket.to(roomId).emit('playerJoined', {
            playerId: socket.id,
            position: playerState.position
        });
        // Send current room state to the new player
        const roomState = Array.from(room.players.entries()).map(([id, state]) => ({
            playerId: id,
            position: state.position
        }));
        socket.emit('roomState', roomState);
    });
    socket.on('updatePosition', (data) => {
        const room = gameRooms.get(data.roomId);
        if (!room)
            return;
        const player = room.players.get(socket.id);
        if (player) {
            player.position = data.position;
            player.lastUpdate = Date.now();
            // Broadcast position update to other players in the room
            socket.to(data.roomId).emit('playerMove', {
                playerId: socket.id,
                position: data.position
            });
        }
    });
    socket.on('disconnect', () => {
        console.log(`Player disconnected: ${socket.id}`);
        // Remove player from all rooms they're in
        gameRooms.forEach((room, roomId) => {
            if (room.players.has(socket.id)) {
                room.players.delete(socket.id);
                io.to(roomId).emit('playerLeft', socket.id);
                // Clean up empty rooms
                if (room.players.size === 0) {
                    gameRooms.delete(roomId);
                }
            }
        });
    });
});
// Start server
const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
    console.log(`Game server running on port ${PORT}`);
});
