/* ============================================
   QUANTUM ARCADE - GAME ENGINE
   Advanced Futuristic Tic Tac Toe
   ============================================ */

class QuantumGame {
    constructor() {
        try {
            // Game State
            this.board = [];
            this.boardSize = 3;
            this.currentPlayer = "x";
            this.gameActive = true;
            this.difficulty = "easy";
            this.mode = "3x3";
            this.stats = this.loadStats();
            this.soundEnabled = true;
            this.particlesEnabled = true;
            this.effectsEnabled = true;
            this.theme = "cyberpunk";
            this.round = 1;
            this.combo = 0;
            this.audioContext = null;
            
            // Gameplay Features
            this.rotateFrequency = 5;
            this.moveCount = 0;
            this.powers = ["gravity-drop", "rotating", "portal-shift"];
            this.currentPower = this.powers[0];
            
            // Winning Conditions
            this.winConditions = {
                "3x3": 3,
                "5x5": 4,
                "7x7": 5
            };
            
            this.init();
        } catch (e) {
            console.error("Game initialization error:", e);
        }
    }
    
    init() {
        try {
            this.setupBoard();
            this.attachListeners();
            this.createParticleCanvas();
            this.loadTheme(this.theme);
            this.updateUI();
            console.log("Game initialized successfully");
        } catch (e) {
            console.error("Error during init:", e);
        }
    }
    
    setupBoard() {
        this.board = Array(this.boardSize * this.boardSize).fill(null);
        const boardEl = document.getElementById("gameBoard");
        if (!boardEl) {
            console.error("Board element not found");
            return;
        }
        
        boardEl.innerHTML = "";
        boardEl.setAttribute("data-size", this.boardSize);
        
        for (let i = 0; i < this.boardSize * this.boardSize; i++) {
            const cell = document.createElement("div");
            cell.className = "cell";
            cell.dataset.index = i;
            cell.addEventListener("click", () => this.handleCellClick(i));
            boardEl.appendChild(cell);
        }
        console.log("Board setup complete with " + (this.boardSize * this.boardSize) + " cells");
    }
    
    handleCellClick(index) {
        if (!this.gameActive || this.board[index] !== null) {
            this.playSound("error");
            return;
        }
        
        this.makeMove(index, this.currentPlayer);
        
        if (!this.gameActive) return;
        
        this.currentPlayer = this.currentPlayer === "x" ? "o" : "x";
        this.updateUI();
        
        if (this.currentPlayer === "o") {
            setTimeout(() => this.aiPlay(), 600);
        }
    }
    
    makeMove(index, player) {
        this.board[index] = player;
        this.moveCount++;
        
        const cell = document.querySelector("[data-index=\"" + index + "\"]");
        if (!cell) return;
        
        cell.dataset.player = player;
        cell.classList.add("filled");
        cell.textContent = player.toUpperCase();
        
        this.playSound("place");
        
        // Check for win
        const winner = this.checkWin();
        if (winner) {
            this.gameActive = false;
            this.handleWin(winner);
            return;
        }
        
        // Check for draw
        if (this.board.every(c => c !== null)) {
            this.gameActive = false;
            const statusEl = document.getElementById("gameStatus");
            if (statusEl) statusEl.textContent = "DRAW!";
            setTimeout(() => this.resetGame(), 2000);
            return;
        }
        
        // Trigger gameplay effects
        if (this.moveCount % this.rotateFrequency === 0 && this.effectsEnabled) {
            this.triggerBoardRotation();
        }
    }
    
    checkWin() {
        const size = this.boardSize;
        const winCondition = this.winConditions[this.mode];
        
        // Check rows
        for (let row = 0; row < size; row++) {
            for (let col = 0; col <= size - winCondition; col++) {
                let symbol = this.board[row * size + col];
                if (!symbol) continue;
                
                let match = true;
                for (let i = 1; i < winCondition; i++) {
                    if (this.board[row * size + col + i] !== symbol) {
                        match = false;
                        break;
                    }
                }
                
                if (match) {
                    const indices = [];
                    for (let i = 0; i < winCondition; i++) {
                        indices.push(row * size + col + i);
                    }
                    this.drawStrikeLine(indices);
                    return symbol;
                }
            }
        }
        
        // Check columns
        for (let col = 0; col < size; col++) {
            for (let row = 0; row <= size - winCondition; row++) {
                let symbol = this.board[row * size + col];
                if (!symbol) continue;
                
                let match = true;
                for (let i = 1; i < winCondition; i++) {
                    if (this.board[(row + i) * size + col] !== symbol) {
                        match = false;
                        break;
                    }
                }
                
                if (match) {
                    const indices = [];
                    for (let i = 0; i < winCondition; i++) {
                        indices.push((row + i) * size + col);
                    }
                    this.drawStrikeLine(indices);
                    return symbol;
                }
            }
        }
        
        // Check diagonals (top-left to bottom-right)
        for (let row = 0; row <= size - winCondition; row++) {
            for (let col = 0; col <= size - winCondition; col++) {
                let symbol = this.board[row * size + col];
                if (!symbol) continue;
                
                let match = true;
                for (let i = 1; i < winCondition; i++) {
                    if (this.board[(row + i) * size + col + i] !== symbol) {
                        match = false;
                        break;
                    }
                }
                
                if (match) {
                    const indices = [];
                    for (let i = 0; i < winCondition; i++) {
                        indices.push((row + i) * size + col + i);
                    }
                    this.drawStrikeLine(indices);
                    return symbol;
                }
            }
        }
        
        // Check diagonals (top-right to bottom-left)
        for (let row = 0; row <= size - winCondition; row++) {
            for (let col = winCondition - 1; col < size; col++) {
                let symbol = this.board[row * size + col];
                if (!symbol) continue;
                
                let match = true;
                for (let i = 1; i < winCondition; i++) {
                    if (this.board[(row + i) * size + (col - i)] !== symbol) {
                        match = false;
                        break;
                    }
                }
                
                if (match) {
                    const indices = [];
                    for (let i = 0; i < winCondition; i++) {
                        indices.push((row + i) * size + (col - i));
                    }
                    this.drawStrikeLine(indices);
                    return symbol;
                }
            }
        }
        
        return null;
    }
    
    drawStrikeLine(indices) {
        const cells = indices.map(i => document.querySelector("[data-index=\"" + i + "\"]"));
        if (cells.length === 0) return;
        
        const firstRect = cells[0].getBoundingClientRect();
        const lastRect = cells[cells.length - 1].getBoundingClientRect();
        const container = document.getElementById("boardContainer");
        if (!container) return;
        
        const containerRect = container.getBoundingClientRect();
        
        const x1 = firstRect.left - containerRect.left + firstRect.width / 2;
        const y1 = firstRect.top - containerRect.top + firstRect.height / 2;
        const x2 = lastRect.left - containerRect.left + lastRect.width / 2;
        const y2 = lastRect.top - containerRect.top + lastRect.height / 2;
        
        const line = document.querySelector("#strikeLine .line");
        if (line) {
            line.setAttribute("x1", x1);
            line.setAttribute("y1", y1);
            line.setAttribute("x2", x2);
            line.setAttribute("y2", y2);
        }
        
        // Highlight winning cells
        cells.forEach(cell => cell && cell.classList.add("winning"));
        
        // Particle explosion
        if (this.particlesEnabled) {
            this.createWinExplosion(cells[Math.floor(cells.length / 2)]);
        }
    }
    
    createWinExplosion(cell) {
        if (!cell) return;
        const rect = cell.getBoundingClientRect();
        const overlay = document.getElementById("particleOverlay");
        if (!overlay) return;
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement("div");
            particle.className = "particle";
            particle.textContent = ["?", "?", "??", "??"][Math.floor(Math.random() * 4)];
            
            const angle = (i / 20) * Math.PI * 2;
            const distance = 100;
            const tx = Math.cos(angle) * distance;
            const ty = Math.sin(angle) * distance;
            
            particle.style.left = (rect.left - overlay.getBoundingClientRect().left + rect.width / 2) + "px";
            particle.style.top = (rect.top - overlay.getBoundingClientRect().top + rect.height / 2) + "px";
            particle.style.setProperty("--tx", tx + "px");
            particle.style.setProperty("--ty", ty + "px");
            
            overlay.appendChild(particle);
            setTimeout(() => particle.remove(), 800);
        }
    }
    
    handleWin(winner) {
        this.playSound("victory");
        
        const playerWon = winner === "x";
        if (playerWon) {
            this.stats.playerWins++;
            this.combo++;
        } else {
            this.stats.aiWins++;
            this.combo = 0;
        }
        
        this.saveStats();
        this.showWinModal(playerWon);
    }
    
    showWinModal(playerWon) {
        const modal = document.getElementById("winModal");
        const winText = document.getElementById("winText");
        const winMessage = document.getElementById("winMessage");
        const winParticles = document.querySelector(".win-particles");
        
        if (!modal || !winText || !winMessage) return;
        
        winText.textContent = playerWon ? "VICTORY!" : "DEFEATED!";
        winMessage.textContent = playerWon ? "You conquered the quantum realm!" : "AI dominated this round!";
        
        if (winParticles) {
            winParticles.innerHTML = "";
            for (let i = 0; i < 30; i++) {
                const particle = document.createElement("div");
                particle.className = "particle";
                particle.textContent = ["?", "?", "??"][Math.floor(Math.random() * 3)];
                particle.style.left = Math.random() * 100 + "%";
                particle.style.top = Math.random() * 100 + "%";
                const angle = Math.random() * Math.PI * 2;
                const distance = 100 + Math.random() * 100;
                particle.style.setProperty("--tx", Math.cos(angle) * distance + "px");
                particle.style.setProperty("--ty", Math.sin(angle) * distance + "px");
                winParticles.appendChild(particle);
            }
        }
        
        modal.classList.add("active");
        const continueBtn = document.getElementById("continueBtn");
        if (continueBtn) continueBtn.style.display = "inline-block";
    }
    
    aiPlay() {
        let bestMove;
        
        switch (this.difficulty) {
            case "easy":
                bestMove = this.getRandomMove();
                break;
            case "smart":
                bestMove = Math.random() > 0.4 ? this.getBestMove() : this.getRandomMove();
                break;
            case "impossible":
                bestMove = this.getBestMove();
                break;
            default:
                bestMove = this.getRandomMove();
        }
        
        if (bestMove !== null && bestMove !== undefined && bestMove >= 0 && bestMove < this.board.length) {
            this.makeMove(bestMove, "o");
            if (this.gameActive) {
                this.currentPlayer = "x";
                this.updateUI();
            }
        }
    }
    
    getRandomMove() {
        const empty = [];
        for (let i = 0; i < this.board.length; i++) {
            if (this.board[i] === null) empty.push(i);
        }
        return empty.length > 0 ? empty[Math.floor(Math.random() * empty.length)] : null;
    }
    
    getBestMove() {
        let bestScore = -Infinity;
        let bestMove = null;
        
        for (let i = 0; i < this.board.length; i++) {
            if (this.board[i] === null) {
                this.board[i] = "o";
                let score = this.minimax(0, false);
                this.board[i] = null;
                
                if (score > bestScore) {
                    bestScore = score;
                    bestMove = i;
                }
            }
        }
        
        return bestMove;
    }
    
    minimax(depth, isMaximizing) {
        const winner = this.getWinner();
        if (winner === "o") return 10 - depth;
        if (winner === "x") return depth - 10;
        if (this.board.every(c => c !== null)) return 0;
        
        if (depth > 4) return 0; // Limit depth for performance
        
        let bestScore = isMaximizing ? -Infinity : Infinity;
        
        for (let i = 0; i < this.board.length; i++) {
            if (this.board[i] === null) {
                this.board[i] = isMaximizing ? "o" : "x";
                let score = this.minimax(depth + 1, !isMaximizing);
                this.board[i] = null;
                
                if (isMaximizing) {
                    bestScore = Math.max(score, bestScore);
                } else {
                    bestScore = Math.min(score, bestScore);
                }
            }
        }
        
        return bestScore;
    }
    
    getWinner() {
        const size = this.boardSize;
        const winCondition = this.winConditions[this.mode];
        
        // Check rows
        for (let row = 0; row < size; row++) {
            for (let col = 0; col <= size - winCondition; col++) {
                let symbol = this.board[row * size + col];
                if (symbol) {
                    let match = true;
                    for (let i = 1; i < winCondition; i++) {
                        if (this.board[row * size + col + i] !== symbol) {
                            match = false;
                            break;
                        }
                    }
                    if (match) return symbol;
                }
            }
        }
        
        // Check columns
        for (let col = 0; col < size; col++) {
            for (let row = 0; row <= size - winCondition; row++) {
                let symbol = this.board[row * size + col];
                if (symbol) {
                    let match = true;
                    for (let i = 1; i < winCondition; i++) {
                        if (this.board[(row + i) * size + col] !== symbol) {
                            match = false;
                            break;
                        }
                    }
                    if (match) return symbol;
                }
            }
        }
        
        return null;
    }
    
    triggerBoardRotation() {
        const container = document.getElementById("boardContainer");
        if (!container) return;
        container.style.animation = "none";
        setTimeout(() => {
            container.style.animation = "boardRotate 0.6s ease-in-out";
        }, 10);
    }
    
    resetGame() {
        this.board = Array(this.boardSize * this.boardSize).fill(null);
        this.currentPlayer = "x";
        this.gameActive = true;
        this.moveCount = 0;
        this.setupBoard();
        
        // Clear strike line
        const line = document.querySelector("#strikeLine .line");
        if (line) {
            line.setAttribute("x1", "0");
            line.setAttribute("y1", "0");
            line.setAttribute("x2", "0");
            line.setAttribute("y2", "0");
        }
        
        // Hide modals
        const winModal = document.getElementById("winModal");
        if (winModal) winModal.classList.remove("active");
        
        const continueBtn = document.getElementById("continueBtn");
        if (continueBtn) continueBtn.style.display = "none";
        
        this.updateUI();
    }
    
    continueGame() {
        this.round++;
        
        // Increase difficulty
        if (this.difficulty === "easy") {
            this.difficulty = "smart";
        } else if (this.difficulty === "smart") {
            this.difficulty = "impossible";
        }
        
        // Rotate power every 2 rounds
        if (this.round % 2 === 0) {
            const currentIndex = this.powers.indexOf(this.currentPower);
            this.currentPower = this.powers[(currentIndex + 1) % this.powers.length];
        }
        
        this.resetGame();
        this.updateUI();
    }
    
    updateUI() {
        try {
            // Update mode selector
            document.querySelectorAll(".btn-mode").forEach(btn => {
                btn.classList.toggle("active", btn.dataset.mode === this.mode);
            });
            
            // Update difficulty selector
            document.querySelectorAll(".btn-diff").forEach(btn => {
                btn.classList.toggle("active", btn.dataset.diff === this.difficulty);
            });
            
            // Update stats
            const playerWins = document.getElementById("playerWins");
            const playerLosses = document.getElementById("playerLosses");
            const winrate = document.getElementById("winrate");
            const aiWins = document.getElementById("aiWins");
            
            if (playerWins) playerWins.textContent = this.stats.playerWins;
            if (playerLosses) playerLosses.textContent = this.stats.aiWins;
            
            if (winrate) {
                const total = this.stats.playerWins + this.stats.aiWins;
                const rate = total === 0 ? 0 : Math.round((this.stats.playerWins / total) * 100);
                winrate.textContent = rate + "%";
            }
            
            if (aiWins) aiWins.textContent = this.stats.aiWins;
            
            const aiDiffDisplay = document.getElementById("aiDiffDisplay");
            if (aiDiffDisplay) aiDiffDisplay.textContent = this.difficulty.toUpperCase();
            
            // Update game status
            const gameStatus = document.getElementById("gameStatus");
            if (gameStatus && this.gameActive) {
                gameStatus.textContent = this.currentPlayer === "x" ? "PLAYER X TURN" : "AI THINKING...";
            }
            
            // Update header
            const levelDisplay = document.getElementById("levelDisplay");
            const roundDisplay = document.getElementById("roundDisplay");
            const comboDisplay = document.getElementById("comboDisplay");
            
            if (levelDisplay) levelDisplay.textContent = this.boardSize;
            if (roundDisplay) roundDisplay.textContent = this.round;
            if (comboDisplay) comboDisplay.textContent = this.combo;
            
            // Update mode info
            const modeInfo = document.getElementById("modeInfo");
            if (modeInfo) {
                const winCondition = this.winConditions[this.mode];
                modeInfo.textContent = this.mode + " • " + winCondition + " in a row";
            }
            
            // Update power display
            const powerNames = {
                "gravity-drop": "GRAVITY DROP",
                "rotating": "ROTATING BOARD",
                "portal-shift": "PORTAL SHIFT"
            };
            const powerDescs = {
                "gravity-drop": "Pieces fall from above",
                "rotating": "Board rotates dynamically",
                "portal-shift": "Random teleportation"
            };
            const powerIcons = {
                "gravity-drop": "?",
                "rotating": "??",
                "portal-shift": "??"
            };
            
            const powerName = document.querySelector(".power-name");
            const powerDesc = document.querySelector(".power-desc");
            const powerIcon = document.querySelector(".power-icon");
            
            if (powerName) powerName.textContent = powerNames[this.currentPower];
            if (powerDesc) powerDesc.textContent = powerDescs[this.currentPower];
            if (powerIcon) powerIcon.textContent = powerIcons[this.currentPower];
        } catch (e) {
            console.error("Error in updateUI:", e);
        }
    }
    
    attachListeners() {
        try {
            // Mode buttons
            document.querySelectorAll(".btn-mode").forEach(btn => {
                btn.addEventListener("click", () => {
                    const oldSize = this.boardSize;
                    this.mode = btn.dataset.mode;
                    this.boardSize = parseInt(this.mode[0]);
                    if (this.boardSize !== oldSize) {
                        this.setupBoard();
                    }
                    this.resetGame();
                });
            });
            
            // Difficulty buttons
            document.querySelectorAll(".btn-diff").forEach(btn => {
                btn.addEventListener("click", () => {
                    this.difficulty = btn.dataset.diff;
                    this.updateUI();
                });
            });
            
            // Game controls
            const newGameBtn = document.getElementById("newGameBtn");
            const continueBtn = document.getElementById("continueBtn");
            const continueWinBtn = document.getElementById("continueWinBtn");
            const restartWinBtn = document.getElementById("restartWinBtn");
            const resetStatsBtn = document.getElementById("resetStatsBtn");
            
            if (newGameBtn) {
                newGameBtn.addEventListener("click", () => {
                    this.round = 1;
                    this.combo = 0;
                    this.resetGame();
                });
            }
            
            if (continueBtn) {
                continueBtn.addEventListener("click", () => {
                    this.continueGame();
                });
            }
            
            if (continueWinBtn) {
                continueWinBtn.addEventListener("click", () => {
                    this.continueGame();
                });
            }
            
            if (restartWinBtn) {
                restartWinBtn.addEventListener("click", () => {
                    this.round = 1;
                    this.combo = 0;
                    this.difficulty = "easy";
                    this.resetGame();
                });
            }
            
            if (resetStatsBtn) {
                resetStatsBtn.addEventListener("click", () => {
                    this.stats = { playerWins: 0, aiWins: 0 };
                    this.saveStats();
                    this.updateUI();
                });
            }
            
            // Settings
            const soundBtn = document.getElementById("soundBtn");
            const themeBtn = document.getElementById("themeBtn");
            const helpBtn = document.getElementById("helpBtn");
            
            if (soundBtn) {
                soundBtn.addEventListener("click", () => {
                    this.soundEnabled = !this.soundEnabled;
                    soundBtn.textContent = this.soundEnabled ? "??" : "??";
                });
            }
            
            if (themeBtn) {
                themeBtn.addEventListener("click", () => {
                    const themes = ["cyberpunk", "space", "samurai", "hologram"];
                    const currentIndex = themes.indexOf(this.theme);
                    const newTheme = themes[(currentIndex + 1) % themes.length];
                    this.loadTheme(newTheme);
                });
            }
            
            if (helpBtn) {
                helpBtn.addEventListener("click", () => {
                    const helpModal = document.getElementById("helpModal");
                    if (helpModal) helpModal.classList.add("active");
                });
            }
            
            const closeHelpModal = document.getElementById("closeHelpModal");
            if (closeHelpModal) {
                closeHelpModal.addEventListener("click", () => {
                    const helpModal = document.getElementById("helpModal");
                    if (helpModal) helpModal.classList.remove("active");
                });
            }
            
            const closeWinModal = document.getElementById("closeWinModal");
            if (closeWinModal) {
                closeWinModal.addEventListener("click", () => {
                    const winModal = document.getElementById("winModal");
                    if (winModal) winModal.classList.remove("active");
                });
            }
            
            // Settings toggles
            const soundToggle = document.getElementById("soundToggle");
            const particlesToggle = document.getElementById("particlesToggle");
            const effectsToggle = document.getElementById("effectsToggle");
            
            if (soundToggle) {
                soundToggle.addEventListener("change", (e) => {
                    this.soundEnabled = e.target.checked;
                });
            }
            
            if (particlesToggle) {
                particlesToggle.addEventListener("change", (e) => {
                    this.particlesEnabled = e.target.checked;
                });
            }
            
            if (effectsToggle) {
                effectsToggle.addEventListener("change", (e) => {
                    this.effectsEnabled = e.target.checked;
                });
            }
        } catch (e) {
            console.error("Error attaching listeners:", e);
        }
    }
    
    loadTheme(theme) {
        this.theme = theme;
        document.body.className = "";
        if (theme !== "cyberpunk") {
            document.body.classList.add("theme-" + theme);
        }
        localStorage.setItem("qtTheme", theme);
    }
    
    createParticleCanvas() {
        try {
            const canvas = document.getElementById("particleCanvas");
            if (!canvas) return;
            
            const ctx = canvas.getContext("2d");
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            
            const particles = [];
            
            const createParticles = () => {
                for (let i = 0; i < 50; i++) {
                    particles.push({
                        x: Math.random() * canvas.width,
                        y: Math.random() * canvas.height,
                        size: Math.random() * 2 + 1,
                        speedX: Math.random() * 0.5 - 0.25,
                        speedY: Math.random() * 0.5 - 0.25,
                        opacity: Math.random() * 0.5 + 0.3
                    });
                }
            };
            
            const animate = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = "rgba(0, 255, 255, 0.3)";
                
                particles.forEach((p) => {
                    p.x += p.speedX;
                    p.y += p.speedY;
                    
                    if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
                    if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;
                    
                    ctx.globalAlpha = p.opacity;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                });
                
                ctx.globalAlpha = 1;
                requestAnimationFrame(animate);
            };
            
            createParticles();
            animate();
        } catch (e) {
            console.error("Error in createParticleCanvas:", e);
        }
    }
    
    playSound(type) {
        if (!this.soundEnabled) return;
        
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            
            const ctx = this.audioContext;
            const now = ctx.currentTime;
            
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            
            switch (type) {
                case "place":
                    osc.frequency.setValueAtTime(400, now);
                    osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
                    osc.start(now);
                    osc.stop(now + 0.1);
                    break;
                case "drop":
                    osc.frequency.setValueAtTime(600, now);
                    osc.frequency.exponentialRampToValueAtTime(300, now + 0.15);
                    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
                    osc.start(now);
                    osc.stop(now + 0.15);
                    break;
                case "victory":
                    const freqs = [262, 330, 392];
                    freqs.forEach((f, i) => {
                        const o = ctx.createOscillator();
                        const g = ctx.createGain();
                        o.connect(g);
                        g.connect(ctx.destination);
                        o.frequency.value = f;
                        g.gain.setValueAtTime(0.1, now + i * 0.1);
                        g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.2);
                        o.start(now + i * 0.1);
                        o.stop(now + i * 0.1 + 0.2);
                    });
                    return;
                case "error":
                    osc.frequency.setValueAtTime(200, now);
                    osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
                    osc.start(now);
                    osc.stop(now + 0.1);
                    break;
            }
        } catch (e) {
            console.error("Sound error:", e);
        }
    }
    
    saveStats() {
        try {
            localStorage.setItem("qtStats", JSON.stringify(this.stats));
        } catch (e) {
            console.error("Error saving stats:", e);
        }
    }
    
    loadStats() {
        try {
            const saved = localStorage.getItem("qtStats");
            return saved ? JSON.parse(saved) : { playerWins: 0, aiWins: 0 };
        } catch (e) {
            return { playerWins: 0, aiWins: 0 };
        }
    }
}

// Initialize game on load
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        console.log("DOM Content Loaded");
        window.game = new QuantumGame();
    });
} else {
    console.log("Document already loaded");
    window.game = new QuantumGame();
}

// Resume audio context
document.addEventListener("click", () => {
    if (window.game && window.game.audioContext && window.game.audioContext.state === "suspended") {
        window.game.audioContext.resume();
    }
});
