const board = document.querySelector(".board");
const startButton = document.querySelector(".btn-start");
const modal = document.querySelector(".modal");
const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".btn-restart");

const scoreDisplay = document.querySelector("#score");
const highScoreDisplay = document.querySelector("#high-score");
const timeDisplay = document.querySelector("#time");

const blockHeight = 30;
const blockWidth = 30;

let setIntervalID = null;

// ⏱️ TIMER
let seconds = 0;
let minutes = 0;
let timerInterval = null;

// 🎯 SCORE
let score = 0;
let highScore = localStorage.getItem("high-score") || 0;
highScoreDisplay.textContent = highScore;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};

const blocks = [];
let snake = [{ x: 1, y: 3 }];

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

let direction = "right";

// ⏱️ TIMER FUNCTIONS
function startTimer() {
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    seconds++;

    if (seconds === 60) {
      minutes++;
      seconds = 0;
    }

    let s = seconds < 10 ? "0" + seconds : seconds;
    let m = minutes < 10 ? "0" + minutes : minutes;

    timeDisplay.textContent = `${m}:${s}`;
  }, 1000);
}

function resetTimer() {
  clearInterval(timerInterval);
  seconds = 0;
  minutes = 0;
  timeDisplay.textContent = "00:00";
}

// 🎯 SCORE FUNCTION
function updateScore() {
  score += 10; // ✅ +10 per food
  scoreDisplay.textContent = score;

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("high-score", highScore);
    highScoreDisplay.textContent = highScore;
  }
}

function render() {
  let head = null;

  if (!blocks[`${food.x}-${food.y}`]) return;

  blocks[`${food.x}-${food.y}`].classList.add("food");

  if (direction === "left") {
    head = { x: snake[0].x, y: snake[0].y - 1 };
  } else if (direction === "right") {
    head = { x: snake[0].x, y: snake[0].y + 1 };
  } else if (direction === "top") {
    head = { x: snake[0].x - 1, y: snake[0].y };
  } else if (direction === "down") {
    head = { x: snake[0].x + 1, y: snake[0].y };
  }

  // 🚨 GAME OVER
  if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
    clearInterval(setIntervalID);
    clearInterval(timerInterval);

    modal.style.display = "flex";
    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";

    return;
  }

  // 🍎 EAT FOOD
  if (head.x === food.x && head.y === food.y) {
    blocks[`${food.x}-${food.y}`].classList.remove("food");

    food = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };

    blocks[`${food.x}-${food.y}`].classList.add("food");

    snake.unshift(head);

    updateScore(); // ✅ score update
  }

  // remove old snake
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
  });

  snake.unshift(head);
  snake.pop();

  // draw new snake
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.add("fill");
  });
}

// ▶ START GAME
startButton.addEventListener("click", function () {
  modal.style.display = "none";

  clearInterval(setIntervalID);

  snake = [{ x: 1, y: 3 }];
  direction = "right"; // ✅ FIXED

  score = 0;
  scoreDisplay.textContent = score;

  resetTimer();
  startTimer();

  setIntervalID = setInterval(render, 250);
});

// 🔁 RESTART GAME
restartButton.addEventListener("click", reStartGame);

function reStartGame() {
  clearInterval(setIntervalID);

  blocks[`${food.x}-${food.y}`].classList.remove("food");

  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
  });

  modal.style.display = "none";

  snake = [{ x: 1, y: 3 }];
  direction = "right"; // ✅ VERY IMPORTANT FIX

  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
  };

  score = 0;
  scoreDisplay.textContent = score;

  resetTimer();
  startTimer();

  setIntervalID = setInterval(render, 250);
}

// 🎮 CONTROLS
addEventListener("keydown", function (event) {
  if (event.key === "ArrowUp" && direction !== "down") {
    direction = "top";
  } else if (event.key === "ArrowDown" && direction !== "top") {
    direction = "down";
  } else if (event.key === "ArrowRight" && direction !== "left") {
    direction = "right";
  } else if (event.key === "ArrowLeft" && direction !== "right") {
    direction = "left";
  }
});