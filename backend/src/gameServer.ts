import { Server } from 'socket.io';
import { createServer } from 'http';
import express from 'express';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*", // Configure this appropriately for production
        methods: ["GET", "POST"]
    }
});

interface GameRoom {
    id: string;
    players: Map<string, PlayerState>;
    gameState: any;
}

interface PlayerState {
    id: string;
    position: { x: number; y: number };
    lastUpdate: number;
}

const gameRooms = new Map<string, GameRoom>();

io.on('connection', (socket) => {
    console.log(`Player connected: ${socket.id}`);

    socket.on('joinRoom', (roomId: string) => {
        let room = gameRooms.get(roomId);
        
        if (!room) {
            room = {
                id: roomId,
                players: new Map(),
                gameState: {}
            };
            gameRooms.set(roomId, room);
        }

        const playerState: PlayerState = {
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

    socket.on('updatePosition', (data: { roomId: string, position: { x: number, y: number } }) => {
        const room = gameRooms.get(data.roomId);
        if (!room) return;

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
