(() => {
const $ = (s, r = document) => r.querySelector(s);
const home = !!$('#top');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, html = '') => { const n = document.createElement(tag); n.className = cls; n.innerHTML = html; document.body.append(n); return n; };
const to = id => home ? '#' + id : 'index.html#' + id;

/* particle field that reacts to the cursor */
if (!reduce) {
  const c = el('canvas', ''); c.id = 'fx';
  const x = c.getContext('2d'); let W, H, pts = [], m = { x: -999, y: -999 };
  const size = () => {
    W = c.width = innerWidth; H = c.height = innerHeight;
    pts = Array.from({ length: Math.min(90, W * H / 16000 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
  };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { m.x = e.clientX; m.y = e.clientY; }, { passive: true });
  const line = (a, b, o) => { x.strokeStyle = `rgba(255,255,255,${o})`; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); };
  (function draw() {
    x.clearRect(0, 0, W, H);
    pts.forEach((p, i) => {
      p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(p.x, p.y, 1.4, 1.4);
      for (let j = i + 1; j < pts.length; j++) { const d = Math.hypot(p.x - pts[j].x, p.y - pts[j].y); if (d < 110) line(p, pts[j], (1 - d / 110) * .09); }
      const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < 170) line(p, m, (1 - d / 170) * .3);
    });
    requestAnimationFrame(draw);
  })();
}

/* progress bar, back to top, active nav link */
const prog = $('#prog') ? null : el('div', 'progress');
const up = el('button', 'totop', '↑'); up.setAttribute('aria-label', 'Back to top');
up.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
const spy = [...document.querySelectorAll('.links a[href^="#"]')];
const onScroll = () => {
  if (prog) prog.style.width = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * 100 + '%';
  up.classList.toggle('show', scrollY > 700);
  let cur; spy.forEach(a => { const s = $(a.getAttribute('href')); if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = a; });
  spy.forEach(a => a.classList.toggle('on', a === cur));
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* command palette (Ctrl+K) which doubles as the mobile menu */
const items = [
  ['Home', home ? '#top' : 'index.html', 'page'], ['About me', to('about'), 'section'], ['Network', to('network'), 'section'],
  ['Projects', 'projects.html', 'page'], ['Updates', 'updates.html', 'page'], ['Arcade', 'arcade.html', 'page'], ['Links', 'links.html', 'page'], ['The full story', 'story.html', 'page'], ['Stack', to('stack'), 'section'], ['Terminal', to('terminal'), 'section'],
  ['Feedback', to('vouches'), 'section'], ['FAQ', to('faq'), 'section'], ['HanzoCheats', 'https://hanzocheats.org', 'link'],
  ['Join the Discord', 'https://discord.gg/hanzocheats', 'link'], ['Terms', 'terms.html', 'legal'], ['Privacy', 'privacy.html', 'legal'], ['Refunds', 'refunds.html', 'legal']
];
const pal = el('div', 'pal', '<div class="pal-box"><input placeholder="Where to?" aria-label="Search the site"><ul></ul></div>');
const input = $('input', pal), list = $('ul', pal); let found = items, sel = 0;
const go = it => { if (!it) return; close(); if (it[2] === 'link') open(it[1], '_blank', 'noopener'); else location.href = it[1]; };
const render = () => {
  list.innerHTML = found.map((it, i) => `<li class="${i === sel ? 'sel' : ''}" data-i="${i}">${it[0]}<small>${it[2]}</small></li>`).join('');
  $('.sel', list)?.scrollIntoView({ block: 'nearest' });
};
const show = () => { pal.classList.add('open'); input.value = ''; found = items; sel = 0; render(); if (innerWidth > 900) input.focus(); };
const close = () => pal.classList.remove('open');
input.oninput = () => { found = items.filter(i => i[0].toLowerCase().includes(input.value.toLowerCase())); sel = 0; render(); };
list.onclick = e => { const li = e.target.closest('li'); if (li) go(found[li.dataset.i]); };
pal.onclick = e => { if (e.target === pal) close(); };
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.classList.contains('open') ? close() : show(); return; }
  if (!pal.classList.contains('open')) return;
  if (e.key === 'Escape') close();
  if (e.key === 'Enter') go(found[sel]);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % (found.length || 1); render(); }
});
const bar = $('.navbar'), join = $('.navbar > .btn');
if (bar && join) {
  const tools = document.createElement('div'); tools.className = 'navtools';
  tools.innerHTML = '<button class="kbtn">Ctrl K</button><button class="burger" aria-label="Open menu">☰</button>';
  bar.append(tools); tools.prepend(join);
  join.classList.add('navjoin');
  tools.querySelectorAll('button').forEach(b => b.onclick = show);
}

/* live Discord presence card */
const card = $('#presence');
if (card) {
  let name = 'lostinstacks';
  const load = () => fetch('https://api.lanyard.rest/v1/users/1495161901330464801').then(r => r.json()).then(({ data }) => {
    if (!data) return;
    const u = data.discord_user; name = u.username;
    const act = data.activities.find(a => a.type !== 4), custom = data.activities.find(a => a.type === 4);
    const label = { online: 'Online', idle: 'Idle', dnd: 'Do not disturb', offline: 'Offline' }[data.discord_status];
    $('#pName').textContent = u.global_name || u.username;
    $('#pLine').textContent = data.listening_to_spotify ? `Listening to ${data.spotify.song}` : act ? `Playing ${act.name}` : custom?.state || `@${u.username} · ${label}`;
  }).catch(() => {});
  load(); setInterval(load, 30000);
  const btn = $('#pCopy');
  btn.onclick = () => navigator.clipboard.writeText(name).then(() => btn.textContent = 'Copied', () => btn.textContent = name)
    .finally(() => setTimeout(() => btn.textContent = 'Copy tag', 1800));
}

/* terminal */
const out = $('#tOut');
if (out) {
  const link = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const cmds = {
    help: 'about     who I am\nprojects  what I run\nstack     what I code in\nstory     how it started\ncontact   reach me\ngames     open the arcade\nmatrix    see for yourself\nclear     wipe the screen',
    about: 'Punch. Independent developer and founder.\nSelf-taught, reverse engineering background, building my own network.',
    projects: `HanzoCheats  [live]     ${link('https://hanzocheats.org', 'hanzocheats.org')}\nLarp Hub     [on break] back later`,
    stack: 'C++  C#  Java  Python  JavaScript  and more\nFrontend + backend.',
    story: link('story.html', 'Read the full story →'),
    games: '<a href="arcade.html">Open the arcade →</a>',
    matrix: 'wake up...',
    sudo: 'nice try.',
    contact: `Discord: ${link('https://discord.gg/hanzocheats', 'discord.gg/hanzocheats')}`,
  };
  const run = raw => {
    const c = raw.trim().toLowerCase(); if (!c) return;
    if (c === 'clear') { out.innerHTML = ''; return; }
    const line = document.createElement('div'); line.className = 'cmd'; line.textContent = '$ ' + c;
    const res = document.createElement('div');
    if (Object.hasOwn(cmds, c)) res.innerHTML = cmds[c]; else res.textContent = `command not found: ${c}. Try "help".`;
    out.append(line, res); out.scrollTop = out.scrollHeight;
    if (c === 'matrix') dispatchEvent(new Event('punch:rain'));
  };
  const tin = $('#tIn');
  tin.addEventListener('keydown', e => { if (e.key === 'Enter') { run(tin.value); tin.value = ''; } });
  document.querySelectorAll('.term-chips button').forEach(b => b.onclick = () => run(b.textContent));
  run('help');
}

/* project filter tabs */
const filters = document.querySelectorAll('.filters button');
filters.forEach(b => b.onclick = () => {
  filters.forEach(o => o.setAttribute('aria-pressed', o === b));
  document.querySelectorAll('.pitem').forEach(p => { p.hidden = b.dataset.f !== 'all' && p.dataset.kind !== b.dataset.f; if (!p.hidden) p.classList.add('in'); });
});

/* music: never autoplays */
const player = el('div', 'player', '<button aria-label="Play music">▶</button><span class="eq"><i></i><i></i><i></i></span><span>Music</span><input type="range" min="0" max="1" step="0.05" value="0.35" aria-label="Volume">');
const audio = new Audio(); audio.loop = true; audio.preload = 'none'; audio.src = 'music/song.mp3'; audio.volume = .35;
const pb = $('button', player);
const sync = () => { const on = !audio.paused; player.classList.toggle('on', on); pb.textContent = on ? '❚❚' : '▶'; pb.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); };
pb.onclick = () => audio.paused ? audio.play().catch(() => {}) : audio.pause();
audio.onplay = audio.onpause = sync;
$('input', player).oninput = e => audio.volume = e.target.value;
})();

/* extra effects */
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

// digital rain: terminal "matrix" or the konami code
const rain = () => {
  if (calm || document.querySelector('.rain')) return;
  const c = document.createElement('canvas'); c.className = 'rain'; document.body.append(c);
  const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const drops = Array.from({ length: Math.ceil(c.width / 16) }, () => Math.random() * -40);
  const t = setInterval(() => {
    x.fillStyle = 'rgba(8,9,10,.14)'; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#4ade80'; x.font = '14px monospace';
    drops.forEach((y, i) => { x.fillText(String.fromCharCode(33 + Math.random() * 93), i * 16, y * 16); drops[i] = y * 16 > c.height && Math.random() > .96 ? 0 : y + 1; });
  }, 45);
  const end = () => { clearInterval(t); c.remove(); };
  c.onclick = end; setTimeout(end, 5000);
};
addEventListener('punch:rain', rain);
const code = 'arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a';
let typed = [];
addEventListener('keydown', e => { typed = [...typed, e.key.toLowerCase()].slice(-10); if (typed.join() === code) rain(); });
if (calm) return;

// headings "decrypt" the first time they appear
const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&';
const decrypt = h => {
  h.setAttribute('aria-label', h.innerText.replace(/\s+/g, ' '));
  const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [];
  while (walker.nextNode()) nodes.push([walker.currentNode, walker.currentNode.textContent]);
  let f = 0; const frames = 16;
  const t = setInterval(() => {
    f++;
    nodes.forEach(([n, s]) => n.textContent = [...s].map((ch, i) => !/\w/.test(ch) || i < s.length * f / frames ? ch : glyphs[Math.random() * glyphs.length | 0]).join(''));
    if (f >= frames) clearInterval(t);
  }, 40);
};
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); decrypt(e.target); } }), { threshold: .6 });
document.querySelectorAll('h1, h2').forEach(h => seen.observe(h));
if (!mouse) return;

// soft glow that follows the cursor
const glow = document.createElement('div'); glow.className = 'glow'; document.body.append(glow);
addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; glow.style.opacity = 1; }, { passive: true });

// cards lean toward the cursor
document.querySelectorAll('.tile, .pitem, .feat, .rev').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    card.style.transitionDelay = '0ms';
    card.style.transform = `perspective(900px) rotateX(${-py * 6}deg) rotateY(${px * 6}deg)`;
  });
  card.addEventListener('pointerleave', () => card.style.transform = '');
});
})();
