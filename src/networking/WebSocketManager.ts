import { Socket } from 'socket.io-client';

export class WebSocketManager {
    private static instance: WebSocketManager;
    private socket: any = null;
    private roomId: string | null = null;

    private constructor() {}

    public static getInstance(): WebSocketManager {
        if (!WebSocketManager.instance) {
            WebSocketManager.instance = new WebSocketManager();
        }
        return WebSocketManager.instance;
    }

    public connect(serverUrl: string): Promise<void> {
        return new Promise((resolve, reject) => {
            try {
                const io = require('socket.io-client');
                this.socket = io(serverUrl, {
                    transports: ['websocket'],
                    autoConnect: true,
                });

                this.socket.on('connect', () => {
                    console.log('Connected to game server');
                    resolve();
                });

                this.socket.on('connect_error', (error: Error) => {
                    console.error('Connection error:', error);
                    reject(error);
                });

                this.setupEventListeners();
            } catch (error) {
                reject(error);
            }
        });
    }

    private setupEventListeners(): void {
        if (!this.socket) return;

        this.socket.on('playerJoined', (data: { playerId: string, position: { x: number, y: number } }) => {
            // Handle new player joining
        });

        this.socket.on('playerLeft', (playerId: string) => {
            // Handle player leaving
        });

        this.socket.on('gameState', (state: any) => {
            // Update game state
        });

        this.socket.on('playerMove', (data: { playerId: string, position: { x: number, y: number } }) => {
            // Update player position
        });
    }

    public joinRoom(roomId: string): void {
        if (!this.socket) return;
        this.socket.emit('joinRoom', roomId);
        this.roomId = roomId;
    }

    public leaveRoom(): void {
        if (!this.socket || !this.roomId) return;
        this.socket.emit('leaveRoom', this.roomId);
        this.roomId = null;
    }

    public updatePlayerPosition(position: { x: number, y: number }): void {
        if (!this.socket || !this.roomId) return;
        this.socket.emit('updatePosition', { roomId: this.roomId, position });
    }

    public disconnect(): void {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }
}
