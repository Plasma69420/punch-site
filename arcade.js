(() => {
// scores live in memory only, so a refresh starts fresh
const $ = id => document.getElementById(id);

/* aim trainer */
const field = $('aimField'), start = $('aimStart');
let hits = 0, shots = 0, left = 0, best = 0, timer, born = 0, times = [];
const stats = () => {
  $('aimHits').textContent = hits; $('aimTime').textContent = left;
  $('aimAcc').textContent = shots ? Math.round(hits / shots * 100) + '%' : '–';
  $('aimMs').textContent = times.length ? Math.round(times.reduce((a, b) => a + b) / times.length) + 'ms' : '–';
  $('aimBest').textContent = best;
};
const spawn = () => {
  field.querySelector('.target')?.remove();
  const t = document.createElement('button'); t.type = 'button'; t.className = 'target'; t.setAttribute('aria-label', 'Target');
  t.style.left = 6 + Math.random() * 88 + '%'; t.style.top = 8 + Math.random() * 84 + '%';
  t.onpointerdown = e => { e.stopPropagation(); hits++; shots++; times.push(performance.now() - born); stats(); spawn(); };
  field.append(t); born = performance.now();
};
field.onpointerdown = () => { if (left > 0) { shots++; stats(); } };
start.onclick = () => {
  clearInterval(timer); hits = shots = 0; times = []; left = 30; start.hidden = true; stats(); spawn();
  timer = setInterval(() => {
    if (--left <= 0) {
      clearInterval(timer); left = 0; best = Math.max(best, hits);
      field.querySelector('.target')?.remove(); start.hidden = false; start.textContent = `${hits} hits. Play again`;
    }
    stats();
  }, 1000);
};

/* snake */
const c = $('snake'), x = c.getContext('2d'), N = 20, S = c.width / N, go = $('snakeStart');
let body, dir, next, food, loop, score = 0, top = 0;
const place = () => { do food = [Math.random() * N | 0, Math.random() * N | 0]; while (body.some(p => p[0] === food[0] && p[1] === food[1])); };
const draw = () => {
  x.clearRect(0, 0, c.width, c.height);
  x.fillStyle = '#4ade80'; x.beginPath(); x.arc((food[0] + .5) * S, (food[1] + .5) * S, S * .32, 0, 7); x.fill();
  body.forEach((p, i) => { x.fillStyle = `rgba(255,255,255,${Math.max(.25, 1 - i / (body.length + 4))})`; x.fillRect(p[0] * S + 1, p[1] * S + 1, S - 2, S - 2); });
  $('snakeScore').textContent = score; $('snakeBest').textContent = top;
};
const stop = () => { clearInterval(loop); loop = null; top = Math.max(top, score); go.hidden = false; go.textContent = `${score} points. Play again`; draw(); };
const step = () => {
  dir = next;
  const h = [(body[0][0] + dir[0] + N) % N, (body[0][1] + dir[1] + N) % N], eat = h[0] === food[0] && h[1] === food[1];
  const solid = eat ? body : body.slice(0, -1);
  if (solid.some(p => p[0] === h[0] && p[1] === h[1])) return stop();
  body.unshift(h);
  if (eat) { score++; place(); } else body.pop();
  draw();
};
const reset = () => { body = [[8, 10], [7, 10], [6, 10]]; dir = next = [1, 0]; score = 0; place(); draw(); };
go.onclick = () => { clearInterval(loop); reset(); go.hidden = true; go.blur(); loop = setInterval(step, 110); };
const turn = d => { if (d[0] !== -dir[0] || d[1] !== -dir[1]) next = d; };
const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const keys = { arrowup: D.up, w: D.up, arrowdown: D.down, s: D.down, arrowleft: D.left, a: D.left, arrowright: D.right, d: D.right };
addEventListener('keydown', e => {
  const d = keys[e.key.toLowerCase()];
  if (!loop || !d || e.ctrlKey || e.metaKey || document.querySelector('.pal.open')) return;
  e.preventDefault(); turn(d);
});
document.querySelectorAll('.pad button').forEach(b => b.onclick = () => loop && turn(D[b.dataset.d]));
reset();
})();
