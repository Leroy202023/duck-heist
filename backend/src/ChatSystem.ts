import { TeamSystem } from './TeamSystem';

export interface ChatMessage {
    id: string;
    senderId: string;
    senderName: string;
    content: string;
    timestamp: number;
    teamOnly: boolean;
}

export class ChatSystem {
    private messages: Map<string, ChatMessage[]> = new Map();
    private messageHistory: number = 50; // Number of messages to keep per room

    constructor(private teamSystem: TeamSystem) {}

    sendMessage(roomId: string, message: ChatMessage): void {
        const roomMessages = this.messages.get(roomId) || [];
        
        // Add new message
        roomMessages.push(message);
        
        // Keep only recent messages
        if (roomMessages.length > this.messageHistory) {
            roomMessages.splice(0, roomMessages.length - this.messageHistory);
        }
        
        this.messages.set(roomId, roomMessages);
    }

    getMessages(roomId: string, playerId: string): ChatMessage[] {
        const messages = this.messages.get(roomId) || [];
        
        // Filter team-only messages
        return messages.filter(msg => {
            if (!msg.teamOnly) return true;
            return this.teamSystem.areTeammates(playerId, msg.senderId);
        });
    }

    clearRoomMessages(roomId: string): void {
        this.messages.delete(roomId);
    }

    getRecentMessages(roomId: string, playerId: string, count: number): ChatMessage[] {
        const messages = this.getMessages(roomId, playerId);
        return messages.slice(-count);
    }
}
