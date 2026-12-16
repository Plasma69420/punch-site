document.querySelectorAll('.yr').forEach(e => e.textContent = new Date().getFullYear());

// live Discord avatar + status via Lanyard
fetch('https://api.lanyard.rest/v1/users/1495161901330464801').then(r => r.json()).then(({data}) => {
  if (!data) return;
  const u = data.discord_user;
  if (u && u.avatar) document.querySelectorAll('.pfpimg').forEach(i => i.src = `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${u.avatar.startsWith('a_') ? 'gif' : 'png'}?size=128`);
  document.querySelectorAll('.pst').forEach(st => { st.className = 'st pst ' + (data.discord_status || 'offline'); st.title = data.discord_status || 'offline'; });
}).catch(() => {});

// scroll reveal + count-up
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('[data-count]').forEach(countUp);
  io.unobserve(e.target);
}), {threshold: .15});
document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(el); });
// anything above the fold shows straight away, even before the first scroll
document.querySelectorAll('.s-hero .rv, .hero .rv, .l-hero .rv').forEach(el => el.classList.add('in'));

function countUp(el) {
  const end = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = performance.now();
  (function tick(t) {
    const p = Math.min((t - t0) / 1200, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
    el.textContent = pre + v + suf;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}

// cursor spotlight on cards
document.querySelectorAll('.card').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', e.clientX - r.left + 'px');
  c.style.setProperty('--my', e.clientY - r.top + 'px');
}));

// HanzoCheats live server stats
const vOn = document.getElementById('vOn');
if (vOn) fetch('https://discord.com/api/v9/invites/hanzocheats?with_counts=true').then(r => r.json()).then(d => {
  if (!d.guild) return;
  const f = n => n.toLocaleString();
  vOn.textContent = f(d.approximate_presence_count) + ' Online';
  document.getElementById('vMem').textContent = f(d.approximate_member_count) + ' Members';
  document.getElementById('vName').textContent = d.guild.name;
  if (d.guild.premium_subscription_count) document.getElementById('vBoost').textContent = d.guild.premium_subscription_count + ' boosts';
  if (d.guild.icon) document.getElementById('vIcon').src = `https://cdn.discordapp.com/icons/${d.guild.id}/${d.guild.icon}.${d.guild.icon.startsWith('a_') ? 'gif' : 'png'}?size=128`;
}).catch(() => {});

// story steps light up one after another
const steps = [...document.querySelectorAll('.step')];
let si = 0;
steps.forEach((s, i) => s.addEventListener('mouseenter', () => { si = i; light(); }));
function light() { steps.forEach((s, i) => s.classList.toggle('on', i === si)); }
if (steps.length) setInterval(() => { si = (si + 1) % steps.length; light(); }, 3200);

// temporary notice: delete this block once regular updates resume
const note = document.createElement('div');
note.className = 'notice wrap';
note.innerHTML = '<span class="dot"></span><p><b>Activity is low right now.</b> Between finals and a vacation, this site most likely won\'t be updated for around 2–3 weeks. Stay tuned.</p>';
document.querySelector('body > nav').after(note);
