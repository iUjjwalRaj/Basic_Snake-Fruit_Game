
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('scoreValue');
const highScoreElement = document.getElementById('highScoreValue');
const pauseBtn = document.getElementById('pauseBtn'); 

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [{ x: 10, y: 10 }];
let direction = 'RIGHT';
let food = { x: 15, y: 15 };
let score = 0;
let speed = 100;
let gameLoopTimeout;
let isPaused = false; 

// High score as number
let highScore = Number(localStorage.getItem("highScore")) || 0;
highScoreElement.innerText = highScore;

// Sounds
const eatSound = new Audio("eat.mp3");
const gameOverSound = new Audio("gameover.mp3");

// Pause Functionality
function togglePause() {
    isPaused = !isPaused;
    
    if (isPaused) {
        pauseBtn.innerText = 'Resume';
        clearTimeout(gameLoopTimeout); 
        
        // Draw a "PAUSED" overlay
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = 'white';
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2);
        ctx.textAlign = 'left'; 
    } else {
        pauseBtn.innerText = 'Pause';
        gameLoop(); 
    }
}

// Attach click event to the button
pauseBtn.addEventListener('click', togglePause);

// Game Loop
function gameLoop() {
    if (isPaused) return; 

    move();

    if (checkCollision()) {
        gameOverSound.play().catch(() => {});
        
        if (score > highScore) {
            highScore = score;
            localStorage.setItem("highScore", highScore);
            highScoreElement.innerText = highScore;
        }

        alert(`Game Over! Your Score: ${score}`);
        resetGame();
        return;
    }

    draw();
    gameLoopTimeout = setTimeout(gameLoop, speed);
}

// Movement
function move() {
    const head = { ...snake[0] };

    if (direction === 'UP') head.y--;
    if (direction === 'DOWN') head.y++;
    if (direction === 'LEFT') head.x--;
    if (direction === 'RIGHT') head.x++;

    snake.unshift(head);

    // Eat food
    if (head.x === food.x && head.y === food.y) {
        score++;
        scoreElement.innerText = score;

        eatSound.play().catch(() => {});

        // Speed update
        if (score % 5 === 0 && speed > 40) {
            speed -= 5;
        }

        placeFood();
    } else {
        snake.pop();
    }
}

// Draw
function draw() {
    // Clear
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid 
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < tileCount; x++) {
        for (let y = 0; y < tileCount; y++) {
            ctx.strokeRect(x * gridSize, y * gridSize, gridSize, gridSize);
        }
    }

    // Food
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);

    // Snake
    ctx.fillStyle = '#00FF00';
    snake.forEach(segment => {
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
    });

    // Score on canvas
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '20px Arial';
    ctx.fillText("Score: " + score, 10, 25);
}

// Safe food placement
function placeFood() {
    let valid = false;

    while (!valid) {
        food = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };

        valid = !snake.some(segment => segment.x === food.x && segment.y === food.y);
    }
}

// Collision
function checkCollision() {
    const head = snake[0];

    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        return true;
    }

    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }

    return false;
}

// Reset
function resetGame() {
    snake = [{ x: 10, y: 10 }];
    direction = 'RIGHT';
    score = 0;
    speed = 100;
    
    // Ensure game unpauses on restart
    isPaused = false;
    pauseBtn.innerText = 'Pause';

    scoreElement.innerText = score;
    placeFood();

    clearTimeout(gameLoopTimeout);
    gameLoop();
}

// Controls
function changeDirection(event) {
    const key = event.key;

    // Allow Spacebar or 'P' to pause/resume via keyboard
    if (key === ' ' || key.toLowerCase() === 'p') {
        togglePause();
        return;
    }

    // Prevent moving the snake while the game is paused
    if (isPaused) return;

    if (key === 'ArrowUp' && direction !== 'DOWN') direction = 'UP';
    if (key === 'ArrowDown' && direction !== 'UP') direction = 'DOWN';
    if (key === 'ArrowLeft' && direction !== 'RIGHT') direction = 'LEFT';
    if (key === 'ArrowRight' && direction !== 'LEFT') direction = 'RIGHT';
}

document.addEventListener('keydown', changeDirection);

// Start
placeFood();
gameLoop();