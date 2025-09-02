const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const state = {
  running: false,
  paused: false,
  gameOver: false,
  score: 0,
  lives: 3,
  time: 0,
  rockTimer: 0,
  controls: { left: false, right: false },
};

const car = { x: 0, y: 0, w: 80, h: 40, color: "#ffffffff", speed: 400 };
const rocks = [];

function resetCar() {
  car.x = canvas.width / 2;
  car.y = canvas.height - 100;
}

function spawnRock() {
  const x = Math.random() * (canvas.width - 40) + 20;
  const r = 20 + Math.random() * 20;
  rocks.push({ x, y: -40, r, vy: 150 + Math.random() * 150 });
}

function resetGame() {
  state.running = false;
  state.paused = false;
  state.gameOver = false;
  state.score = 0;
  state.lives = 3;
  state.time = 0;
  state.rockTimer = 0;
  rocks.length = 0;
  resetCar();
  updateHUD();
}

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a")
    state.controls.left = true;
  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d")
    state.controls.right = true;
  if (e.key.toLowerCase() === "p") togglePause();
  if (e.key.toLowerCase() === "r") restart();
});
window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a")
    state.controls.left = false;
  if (e.key === "ArrowRight" || e.key.toLowerCase() === "d")
    state.controls.right = false;
});

const overlay = document.getElementById("overlay");
document.getElementById("btnStart").addEventListener("click", start);

function start() {
  if (state.gameOver) return restart();
  overlay.style.display = "none";
  state.running = true;
}
function togglePause() {
  if (state.running && !state.gameOver) state.paused = !state.paused;
}
function restart() {
  resetGame();
  start();
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (state.running && !state.paused && !state.gameOver) {
    update(dt);
  }
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function update(dt) {
  state.time += dt;
  state.rockTimer += dt;
  if (state.rockTimer > 0.7) {
    spawnRock();
    state.rockTimer = 0;
  }
  const dir = (state.controls.left ? -1 : 0) + (state.controls.right ? 1 : 0);
  car.x += dir * car.speed * dt;
  if (car.x < car.w / 2) car.x = car.w / 2;
  if (car.x > canvas.width - car.w / 2) car.x = canvas.width - car.w / 2;

  for (let i = rocks.length - 1; i >= 0; i--) {
    const rk = rocks[i];
    rk.y += rk.vy * dt;
    if (rk.y - rk.r > canvas.height) {
      rocks.splice(i, 1);
      state.score += 10;
    }
  }
  for (let i = rocks.length - 1; i >= 0; i--) {
    const rk = rocks[i];
    if (
      circleRectOverlap(
        rk.x,
        rk.y,
        rk.r,
        car.x - car.w / 2,
        car.y - car.h / 2,
        car.w,
        car.h
      )
    ) {
      rocks.splice(i, 1);
      hit();
    }
  }
  updateHUD();
}

function hit() {
  state.lives--;
  if (state.lives <= 0) gameOver();
}
function gameOver() {
  state.gameOver = true;
  state.running = false;
  overlay.style.display = "grid";
  overlay.querySelector("h2").textContent = "Game Over";
  overlay.querySelector("p").textContent = `You scored ${state.score} points.`;
  overlay.querySelector("button").textContent = "Play Again";
}
function updateHUD() {
  document.getElementById("score").textContent = state.score;
  document.getElementById("lives").textContent = state.lives;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#1e014eff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "yellow";
  ctx.lineWidth = 6;
  ctx.setLineDash([20, 20]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = car.color;
  ctx.fillRect(car.x - car.w / 2, car.y - car.h / 2, car.w, car.h);
  ctx.fillStyle = "#ff0000ff";
  for (const rk of rocks) {
    ctx.beginPath();
    ctx.arc(rk.x, rk.y, rk.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function circleRectOverlap(cx, cy, cr, rx, ry, rw, rh) {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

resetGame();
