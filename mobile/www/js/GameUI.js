class GameUI {
    constructor() {
        this.container = document.getElementById('gameContainer');
        this.setupUI();
    }

    setupUI() {
        this.createChatWindow();
        this.createPowerUpDisplay();
        this.createTeamScoreboard();
        this.createGameControls();
    }

    createChatWindow() {
        this.chatWindow = document.createElement('div');
        this.chatWindow.className = 'chat-window';
        this.chatWindow.innerHTML = `
            <div class="chat-messages"></div>
            <div class="chat-input">
                <input type="text" placeholder="Type message...">
                <button class="send-button">Send</button>
                <button class="team-chat-toggle">Team</button>
            </div>
        `;
        this.container.appendChild(this.chatWindow);
    }

    createPowerUpDisplay() {
        this.powerUpDisplay = document.createElement('div');
        this.powerUpDisplay.className = 'power-up-display';
        this.container.appendChild(this.powerUpDisplay);
    }

    createTeamScoreboard() {
        this.teamScoreboard = document.createElement('div');
        this.teamScoreboard.className = 'team-scoreboard';
        this.container.appendChild(this.teamScoreboard);
    }

    createGameControls() {
        const controls = document.createElement('div');
        controls.className = 'game-controls';
        
        // Movement joystick
        const joystick = document.createElement('div');
        joystick.className = 'virtual-joystick';
        joystick.innerHTML = '<div class="virtual-joystick-knob"></div>';
        
        // Action buttons
        const actionButtons = document.createElement('div');
        actionButtons.className = 'action-buttons';
        actionButtons.innerHTML = `
            <button class="action-button" id="powerupBtn">P</button>
            <button class="action-button" id="stealBtn">S</button>
            <button class="action-button" id="chatBtn">C</button>
        `;
        
        controls.appendChild(joystick);
        controls.appendChild(actionButtons);
        this.container.appendChild(controls);

        this.setupControlListeners(joystick);
    }

    setupControlListeners(joystick) {
        let isDragging = false;
        const knob = joystick.querySelector('.virtual-joystick-knob');
        const joystickBounds = joystick.getBoundingClientRect();
        const maxDistance = (joystickBounds.width - knob.offsetWidth) / 2;

        const handleStart = (e) => {
            isDragging = true;
            handleMove(e);
        };

        const handleMove = (e) => {
            if (!isDragging) return;

            const touch = e.type.startsWith('touch') ? e.touches[0] : e;
            const x = touch.clientX - joystickBounds.left - joystickBounds.width / 2;
            const y = touch.clientY - joystickBounds.top - joystickBounds.height / 2;

            const angle = Math.atan2(y, x);
            const distance = Math.min(maxDistance, Math.hypot(x, y));
            const moveX = distance * Math.cos(angle);
            const moveY = distance * Math.sin(angle);

            knob.style.transform = `translate(${moveX}px, ${moveY}px)`;
            
            // Emit movement event
            const normalizedX = moveX / maxDistance;
            const normalizedY = moveY / maxDistance;
            this.onMove && this.onMove(normalizedX, normalizedY);
        };

        const handleEnd = () => {
            isDragging = false;
            knob.style.transform = 'translate(0, 0)';
            this.onMove && this.onMove(0, 0);
        };

        joystick.addEventListener('touchstart', handleStart);
        joystick.addEventListener('touchmove', handleMove);
        joystick.addEventListener('touchend', handleEnd);
        joystick.addEventListener('mousedown', handleStart);
        document.addEventListener('mousemove', handleMove);
        document.addEventListener('mouseup', handleEnd);
    }

    updatePowerUps(activePowerUps) {
        this.powerUpDisplay.innerHTML = activePowerUps.map(powerUp => `
            <div class="power-up-item ${powerUp.type.toLowerCase()}">
                <div class="power-up-icon"></div>
                <div class="power-up-timer">${Math.ceil((powerUp.duration - (Date.now() - powerUp.startTime)) / 1000)}s</div>
            </div>
        `).join('');
    }

    updateTeamScores(scores) {
        this.teamScoreboard.innerHTML = scores.map(team => `
            <div class="team-score" style="color: ${team.color}">
                <span class="team-name">${team.name}</span>
                <span class="team-points">${team.score}</span>
            </div>
        `).join('');
    }

    addChatMessage(message) {
        const messagesContainer = this.chatWindow.querySelector('.chat-messages');
        const messageElement = document.createElement('div');
        messageElement.className = `chat-message ${message.teamOnly ? 'team-only' : ''}`;
        messageElement.innerHTML = `
            <span class="sender">${message.senderName}:</span>
            <span class="content">${message.content}</span>
        `;
        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}
