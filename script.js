(() => {
  const N = 20, CELL = 24, SIZE = N * CELL;
  const cv = document.getElementById('game'), ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const scoreEl = $('score'), bestEl = $('best'), startEl = $('start'), overEl = $('over');

  // Sharp rendering on high-DPI screens
  const dpr = window.devicePixelRatio || 1;
  cv.width = cv.height = SIZE * dpr;
  ctx.scale(dpr, dpr);

  // Difficulty settings: start speed, fastest speed, speed-up per food (ms), number of rocks
  const LEVELS = {
    easy:   { name: 'Easy',   start: 260, floor: 150, step: 1.5, rocks: 0 },
    medium: { name: 'Medium', start: 210, floor: 100, step: 2,   rocks: 0 },
    hard:   { name: 'Hard',   start: 170, floor: 75,  step: 2,   rocks: 8 }
  };
  let level = 'medium', L = LEVELS[level], rocks = [];
  const bests = { easy: 0, medium: 0, hard: 0 }; // separate best score per level
  try { for (const k in bests) bests[k] = +localStorage.getItem('snakeBest_' + k) || 0; } catch (e) {}
  function setLevel(k) {
    level = k; L = LEVELS[k];
    $('lvl').textContent = L.name; bestEl.textContent = bests[k];
  }
  setLevel('medium');
  function makeRocks() {
    rocks = [];
    while (rocks.length < L.rocks) {
      const p = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
      if (Math.abs(p.y - 10) <= 1 && p.x <= 15) continue; // keep the snake's starting lane clear
      if (rocks.some(r => r.x === p.x && r.y === p.y)) continue;
      rocks.push(p);
    }
  }

  const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  let snake, prev, dir, queue, food, eaten, score, tickMs, acc, last, state = 'ready';

  function reset() {
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    prev = snake.map(s => ({ ...s }));
    dir = [1, 0]; queue = [];
    eaten = 0; score = 0; tickMs = L.start; acc = 0;
    makeRocks();
    scoreEl.textContent = 0;
    placeFood();
  }

  function placeFood() {
    let p;
    do { p = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; }
    while (snake.some(s => s.x === p.x && s.y === p.y) || rocks.some(r => r.x === p.x && r.y === p.y));
    food = p;
  }

  // One logic step: the game state moves one grid cell
  function step() {
    if (queue.length) dir = queue.shift();
    const head = { x: snake[0].x + dir[0], y: snake[0].y + dir[1] };
    const willEat = head.x === food.x && head.y === food.y;
    const body = willEat ? snake : snake.slice(0, -1); // tail moves away, so it's safe to enter
    if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || body.some(s => s.x === head.x && s.y === head.y) || rocks.some(r => r.x === head.x && r.y === head.y)) {
      return gameOver();
    }
    const old = snake;
    snake = [head, ...old];
    if (willEat) {
      eaten++; score += 10;
      tickMs = Math.max(L.floor, L.start - eaten * L.step); // speeds up as you grow
      scoreEl.textContent = score;
      placeFood();
    } else snake.pop();
    // each segment animates from where it was to where it is now
    prev = snake.map((s, i) => ({ ...(old[Math.min(i, old.length - 1)]) }));
  }

  function gameOver() {
    state = 'over';
    if (score > bests[level]) {
      bests[level] = score; bestEl.textContent = score;
      try { localStorage.setItem('snakeBest_' + level, score); } catch (e) {}
    }
    $('final').textContent = L.name + ' · Score: ' + score + (score && score === bests[level] ? ' (new best!)' : '');
    overEl.classList.remove('hidden');
  }

  function start() {
    reset(); state = 'play';
    startEl.classList.add('hidden'); overEl.classList.add('hidden');
    last = performance.now();
  }

  function turn(d) {
    const ref = queue.length ? queue[queue.length - 1] : dir;
    if (d[0] === -ref[0] && d[1] === -ref[1]) return; // no 180° reversal
    if (d[0] === ref[0] && d[1] === ref[1]) return;
    if (queue.length < 2) queue.push(d); // small buffer = responsive quick turns
  }

  addEventListener('keydown', e => {
    if (DIRS[e.key]) {
      e.preventDefault();
      if (state === 'ready' || state === 'over') return start();
      if (state === 'play') turn(DIRS[e.key]);
    } else if (e.key === ' ') {
      e.preventDefault();
      if (state === 'play') state = 'pause';
      else if (state === 'pause') { state = 'play'; last = performance.now(); }
      else start();
    }
  });
  document.querySelectorAll('[data-level]').forEach(b => b.onclick = () => { setLevel(b.dataset.level); start(); });
  $('restartBtn').onclick = start;
  $('menuBtn').onclick = () => { state = 'ready'; overEl.classList.add('hidden'); startEl.classList.remove('hidden'); };

  // Swipe support
  let t0 = null;
  cv.addEventListener('touchstart', e => { t0 = e.touches[0]; }, { passive: true });
  cv.addEventListener('touchend', e => {
    if (!t0 || state !== 'play') return;
    const t = e.changedTouches[0], dx = t.clientX - t0.clientX, dy = t.clientY - t0.clientY;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? DIRS.ArrowRight : DIRS.ArrowLeft) : (dy > 0 ? DIRS.ArrowDown : DIRS.ArrowUp));
  }, { passive: true });

  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }

  function draw(alpha, now) {
    ctx.clearRect(0, 0, SIZE, SIZE);
    // checkerboard
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#0f141d' : '#0b0f16';
      ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
    }
    // rocks (Hard level)
    ctx.fillStyle = '#566179';
    for (const r of rocks) rr(r.x * CELL + 2, r.y * CELL + 2, CELL - 4, CELL - 4, 6);
    // food with a gentle pulse
    const pulse = 1 + Math.sin(now / 150) * 0.08, fr = CELL * 0.36 * pulse;
    ctx.shadowColor = '#ff4d6d'; ctx.shadowBlur = 14; ctx.fillStyle = '#ff4d6d';
    ctx.beginPath(); ctx.arc((food.x + .5) * CELL, (food.y + .5) * CELL, fr, 0, 7); ctx.fill();
    // snake (tail first so the head is on top)
    ctx.shadowColor = '#2ee59d'; ctx.shadowBlur = 10;
    for (let i = snake.length - 1; i >= 0; i--) {
      const a = prev[i], b = snake[i];
      const x = (a.x + (b.x - a.x) * alpha) * CELL, y = (a.y + (b.y - a.y) * alpha) * CELL;
      const g = 1 - i / (snake.length + 6) * 0.55;
      ctx.fillStyle = i === 0 ? '#7dffc6' : `rgb(${46 * g | 0},${229 * g | 0},${157 * g | 0})`;
      rr(x + 1.5, y + 1.5, CELL - 3, CELL - 3, 7);
    }
    ctx.shadowBlur = 0;
    // eyes
    const h = snake[0], hp = prev[0];
    const hx = (hp.x + (h.x - hp.x) * alpha) * CELL + CELL / 2, hy = (hp.y + (h.y - hp.y) * alpha) * CELL + CELL / 2;
    ctx.fillStyle = '#06281b';
    const px = -dir[1], py = dir[0]; // perpendicular to travel direction
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(hx + dir[0] * 4 + px * 5 * s, hy + dir[1] * 4 + py * 5 * s, 2.2, 0, 7);
      ctx.fill();
    }
  }

  // Main loop: logic runs at a fixed rate, drawing runs every frame (smooth interpolation)
  function frame(now) {
    if (state === 'play') {
      acc += Math.min(now - last, 100); // clamp so a tab switch doesn't cause a jump
      last = now;
      while (acc >= tickMs && state === 'play') { acc -= tickMs; step(); }
    }
    draw(state === 'play' ? Math.min(acc / tickMs, 1) : 1, now);
    requestAnimationFrame(frame);
  }

  reset();
  requestAnimationFrame(frame);
})();
