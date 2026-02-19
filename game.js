

/* --- NEON DODGE MINI GAME --- */
const gameOverlay = document.getElementById('game-overlay');
const gameCanvas = document.getElementById('gameCanvas');
const gameCtx = gameCanvas.getContext('2d');
const scoreEl = document.getElementById('score');
const gameOverMsg = document.getElementById('game-over-msg');
const restartBtn = document.getElementById('restart-btn');
const closeGameBtn = document.getElementById('close-game-btn');
const playGameBtn = document.getElementById('play-game-btn');

let gameRunning = false;
let score = 0;
let player = { x: 0, y: 0, size: 20, speed: 5 };
let enemies = [];
let gameLoopId;

function initGame() {
    gameCanvas.width = window.innerWidth;
    gameCanvas.height = window.innerHeight;
    player.x = gameCanvas.width / 2;
    player.y = gameCanvas.height - 50;
    enemies = [];
    score = 0;
    scoreEl.innerText = score;
    gameOverMsg.classList.add('hidden');
    restartBtn.classList.add('hidden');
    gameRunning = true;
    loop();
}

class Enemy {
    constructor() {
        this.size = Math.random() * 30 + 10;
        this.x = Math.random() * (gameCanvas.width - this.size);
        this.y = -this.size;
        this.speed = Math.random() * 3 + 2 + (score * 0.1); // Difficulty curve
        this.color = '#ff003c'; // Cyberpunk Red
    }
    update() {
        this.y += this.speed;
    }
    draw() {
        gameCtx.fillStyle = this.color;
        // Optimized: Removed shadowBlur for performance
        gameCtx.fillRect(this.x, this.y, this.size, this.size);
    }
}

function loop() {
    if (!gameRunning) return;

    gameCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

    // Update Player (Mouse Follow)
    // Managed via mousemove listener below

    // Draw Player
    gameCtx.fillStyle = '#39ff14';
    // Optimized: Removed shadowBlur
    gameCtx.fillRect(player.x - player.size / 2, player.y - player.size / 2, player.size, player.size);

    // Spawn Enemies
    if (Math.random() < 0.05 + (score * 0.001)) {
        enemies.push(new Enemy());
    }

    // Handle Enemies
    for (let i = 0; i < enemies.length; i++) {
        enemies[i].update();
        enemies[i].draw();

        // Collision
        if (
            player.x < enemies[i].x + enemies[i].size &&
            player.x + player.size > enemies[i].x &&
            player.y < enemies[i].y + enemies[i].size &&
            player.y + player.size > enemies[i].y
        ) {
            gameOver();
        }

        // Score
        if (enemies[i].y > gameCanvas.height) {
            enemies.splice(i, 1);
            score++;
            scoreEl.innerText = score;
            i--;
        }
    }

    gameLoopId = requestAnimationFrame(loop);
}

function gameOver() {
    gameRunning = false;
    cancelAnimationFrame(gameLoopId);
    gameOverMsg.classList.remove('hidden');
    restartBtn.classList.remove('hidden');
}

// Controls
gameCanvas.addEventListener('mousemove', (e) => {
    if (gameRunning) {
        const rect = gameCanvas.getBoundingClientRect();
        player.x = e.clientX - rect.left;
        // Keep player at bottom, maybe allow Y movement later if wanted
    }
});

// Touch Controls (Mobile)
function handleTouch(e) {
    if (gameRunning) {
        e.preventDefault(); // Prevent scrolling
        const rect = gameCanvas.getBoundingClientRect();
        // Use the first touch point
        if (e.touches && e.touches.length > 0) {
            player.x = e.touches[0].clientX - rect.left;
        }
    }
}

gameCanvas.addEventListener('touchstart', handleTouch, { passive: false });
gameCanvas.addEventListener('touchmove', handleTouch, { passive: false });

// UI Event Listeners
if (playGameBtn) {
    playGameBtn.addEventListener('click', () => {
        gameOverlay.classList.remove('hidden');
        initGame();
    });
}

closeGameBtn.addEventListener('click', () => {
    gameOverlay.classList.add('hidden');
    gameRunning = false;
    cancelAnimationFrame(gameLoopId);
});

restartBtn.addEventListener('click', () => {
    initGame();
});

window.addEventListener('resize', () => {
    if (!gameOverlay.classList.contains('hidden')) {
        gameCanvas.width = window.innerWidth;
        gameCanvas.height = window.innerHeight;
    }
});
