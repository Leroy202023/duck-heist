"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatSystem = void 0;
class ChatSystem {
    constructor(teamSystem) {
        this.teamSystem = teamSystem;
        this.messages = new Map();
        this.messageHistory = 50; // Number of messages to keep per room
    }
    sendMessage(roomId, message) {
        const roomMessages = this.messages.get(roomId) || [];
        // Add new message
        roomMessages.push(message);
        // Keep only recent messages
        if (roomMessages.length > this.messageHistory) {
            roomMessages.splice(0, roomMessages.length - this.messageHistory);
        }
        this.messages.set(roomId, roomMessages);
    }
    getMessages(roomId, playerId) {
        const messages = this.messages.get(roomId) || [];
        // Filter team-only messages
        return messages.filter(msg => {
            if (!msg.teamOnly)
                return true;
            return this.teamSystem.areTeammates(playerId, msg.senderId);
        });
    }
    clearRoomMessages(roomId) {
        this.messages.delete(roomId);
    }
    getRecentMessages(roomId, playerId, count) {
        const messages = this.getMessages(roomId, playerId);
        return messages.slice(-count);
    }
}
exports.ChatSystem = ChatSystem;
