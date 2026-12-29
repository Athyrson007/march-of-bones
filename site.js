'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- som: só depois que a pessoa liga ---------- */
let sound = false; const pool = {};
function sfx(n, v = .5) { if (!sound) return; const a = pool[n] ||= new Audio(`som/${n}.mp3`); const c = a.paused ? a : a.cloneNode(); c.volume = v; c.currentTime = 0; c.play().catch(() => {}); }
function setSound(on) { sound = on; const b = $('#som'); b.setAttribute('aria-pressed', on); b.querySelector('i').textContent = on ? 'ligado' : 'desligado'; }
$('#som').onclick = () => { setSound(!sound); sfx('sino'); };

/* ---------- lascas por cima de tudo ---------- */
const bitsC = $('#lascas'), bx = bitsC.getContext('2d'); let bits = [], bitsOn = false;
function burst(x, y, n, tones, force = 260, size = 5, up = 1) {
  if (calm) return;
  for (let i = 0; i < n; i++) bits.push({ x, y, vx: rnd(-.7, .7) * force, vy: -rnd(.4, 1.2) * force * up, t: 0, l: rnd(.5, 1.1), r: rnd(.7, 1.5) * size, c: tones[i % tones.length], a: rnd(0, 6), g: 650 });
  if (!bitsOn) { bitsOn = true; bitsC.width = innerWidth; bitsC.height = innerHeight; let was = performance.now(); requestAnimationFrame(function f(now) {
    const dt = Math.min(.04, (now - was) / 1000); was = now; bx.clearRect(0, 0, bitsC.width, bitsC.height);
    bits = bits.filter(b => (b.t += dt) < b.l);
    for (const b of bits) { b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; bx.save(); bx.translate(b.x, b.y); bx.rotate(b.a + b.t * 7); bx.globalAlpha = 1 - b.t / b.l; bx.fillStyle = b.c; bx.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); bx.restore(); }
    if (bits.length) requestAnimationFrame(f); else { bitsOn = false; bx.clearRect(0, 0, bitsC.width, bitsC.height); }
  }); }
}
const BONE = ['#f4e6c6', '#d9c69c', '#8dff3f'], WOODS = ['#e0b04a', '#a87a2c', '#6b4630'], SLIME = ['#b6ff2e', '#5fae1c'], DIRT = ['#5a4a3c', '#8a7a66'], GOLD = ['#ffc93c', '#ffe58a', '#c98a1b'];
const replay = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); el.addEventListener('animationend', () => el.classList.remove(c), { once: true }); };

/* ---------- capa: cada palavra bate junto com a voz ---------- */
const words = $$('.letreiro img'), film = $('#marcha'), WHEN = [1.07, 2.04, 2.47], FALL = .16;
let intro = 0;
function title(clock) {
  const run = ++intro; let n = 0; words.forEach(w => { w.classList.remove('bate'); w.style.opacity = 0; });
  (function f() { if (run !== intro) return; const t = clock(); while (n < 3 && t >= WHEN[n] - FALL) { words[n].style.opacity = ''; replayTitle(words[n++]); } if (n < 3) requestAnimationFrame(f); })();
}
function replayTitle(w) { void w.offsetWidth; w.classList.add('bate'); }
const start = performance.now() - 700; title(() => (performance.now() - start) / 1000);
film.play().catch(() => {});
$('#ouvir').onclick = e => {
  e.stopPropagation(); setSound(true); scrollTo({ top: 0 });
  const v = pool.nome ||= new Audio('som/nome.mp3'); v.currentTime = 0; v.volume = .9; film.currentTime = 0; film.play().catch(() => {});
  v.play().then(() => title(() => v.currentTime)).catch(() => {});
};
$('#capa').addEventListener('click', e => { if (e.target.closest('a,button')) return; burst(e.clientX, e.clientY, 14, BONE); sfx('hit'); });
new IntersectionObserver(([x]) => x.isIntersecting ? film.play().catch(() => {}) : film.pause()).observe(film);

/* ---------- objetos ---------- */
let sheet, map = {}, beasts = [];
const PIC = { bau: 'bau-aberto', lapide: 'lapide-mao', corvo: 'corvo-voa', pote: 'pote-acorda', boneco: 'boneco-sem' };
$$('.peca').forEach(p => {
  const k = p.dataset.p, img = new Image(); img.alt = ''; img.src = `img/peca-${k}.webp`; p.append(img); p.type = 'button';
  if (PIC[k]) new Image().src = `img/peca-${PIC[k]}.webp`;
  let n = 0, open = false, timer;
  const swap = on => { open = on; img.src = `img/peca-${on ? PIC[k] : k}.webp`; };
  p.hitIt = hard => { n++; replay(p, 'balanca'); const r = p.getBoundingClientRect(); burst(r.x + r.width / 2, r.y + r.height * .35, 14, WOODS); sfx(hard ? 'slam' : 'hit'); if (!open && (hard || n >= 4)) { swap(true); n = 0; burst(r.x + r.width / 2, r.y, 22, WOODS, 420, 7); setTimeout(() => swap(false), 3500); } };
  p.onclick = e => {
    e.stopPropagation(); const r = p.getBoundingClientRect(), x = r.x + r.width / 2, top = r.y + r.height * .2; n++;
    if (k === 'sino') { replay(p, 'balanca'); sfx('sino'); }
    else if (k === 'lanterna') { replay(p, 'balanca'); p.classList.toggle('apagada'); sfx('tick'); }
    else if (k === 'caldeirao') { replay(p, 'amassa'); burst(x, top, 16, SLIME, 300, 6); sfx('bolha'); if (n % 3 === 0) leap(x, top); }
    else if (k === 'pote') { replay(p, 'balanca'); swap(true); clearTimeout(timer); timer = setTimeout(() => swap(false), 3000); burst(x, top, 8, SLIME, 180); sfx('bolha'); }
    else if (k === 'tentaculo') { replay(p, 'some-e-volta'); burst(x, r.bottom - 14, 14, DIRT); sfx('slam'); }
    else if (k === 'lapide') { replay(p, 'amassa'); burst(x, r.bottom - 10, 12, DIRT); if (open) { swap(false); n = 0; sfx('fall'); } else if (n >= 3) { swap(true); burst(x, r.bottom - 10, 24, [...DIRT, '#e9dcc0'], 380, 7); sfx('rise'); } else sfx('hit'); }
    else if (k === 'corvo') { if (open) return; swap(true); replay(p, 'voa'); burst(x, top, 8, ['#1c0c18', '#4a2a5a']); sfx('shot'); setTimeout(() => swap(false), 4900); }
    else if (k === 'bau') { replay(p, 'amassa'); swap(!open); if (open) burst(x, top, 32, GOLD, 430, 8); sfx(open ? 'coin' : 'press'); }
    else if (k === 'boneco') p.hitIt(false);
    else if (k === 'canhao') { replay(p, 'coice'); sfx('boom'); burst(r.right, r.y + 10, 16, ['#ff9a3c', '#ffc93c', '#cfc6d6'], 260, 7); const mark = p.parentElement.querySelector('[data-p=boneco]'); ball(r.right, r.y + 14, mark); }
  };
});
function ball(x, y, mark) {
  const b = document.createElement('i'); b.style.cssText = 'position:fixed;left:0;top:0;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#a29bb0,#5f5968 45%,#1d1420);z-index:39;pointer-events:none'; document.body.append(b);
  const m = mark.getBoundingClientRect(), dx = m.x + m.width / 2 - x, dy = m.y + m.height * .4 - y;
  b.animate(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return { transform: `translate(${x + dx * u}px,${y + dy * u - Math.sin(u * Math.PI) * 170}px)` }; }), { duration: 850 }).onfinish = () => { b.remove(); mark.hitIt(true); };
}
function leap(x, y) {
  if (!beasts.length) return; const i = new Image(); i.src = `img/m-${pick(beasts).id}.webp`; i.alt = ''; i.style.cssText = 'position:fixed;left:0;top:0;height:96px;width:auto;z-index:39;pointer-events:none'; document.body.append(i);
  const d = x < innerWidth / 2 ? 1 : -1;
  i.animate(Array.from({ length: 13 }, (_, k) => { const t = k / 12 * 1.7; return { transform: `translate(${x - 40 + d * t * 210}px,${y - 40 - 560 * t + 560 * t * t}px) rotate(${d * t * 300}deg)` }; }), { duration: 1700 }).onfinish = () => i.remove(); sfx('magic');
}

/* ---------- minijogo ---------- */
const cv = $('#batalha'), cx = cv.getContext('2d'), arena = $('.arena');
let W = 0, H = 0, D = 1, play = false, seen = false, units = [], hub, aim, clock = 0, downs = 0, next = 0, over = 0, props = [];
const KIND = { soldier: [10, 2, 1], peasant: [7, 2, .95], hound: [7, 2, 1.45], striker: [11, 5, 1.2], tank: [30, 2, .75], lancer: [16, 3, .9], knight: [38, 4, 1.05], giant: [150, 9, .65] };
const HARD = ['soldier', 'peasant', 'hound', 'soldier', 'striker', 'lancer', 'tank', 'knight', 'giant'];
const unit = (k, mine, x, y) => ({ k, mine, x, y, hp: KIND[k][0], cd: rnd(0, .6), hop: rnd(0, 6), bump: 0, born: clock, sx: rnd(-1, 1), sy: rnd(-1, 1), away: 0, out: 0 });
function size() { D = Math.min(2, devicePixelRatio || 1); W = arena.clientWidth; H = arena.clientHeight; cv.width = W * D; cv.height = H * D; props = Array.from({ length: Math.round(W / 130) }, () => [Math.random() * W, rnd(.12, .96) * H, rnd(4, 10), rnd(0, 6)]); }
function reset() { units = []; downs = 0; over = 0; next = clock + 1; hub = { x: W / 2, y: H / 2 }; aim = { x: W / 2, y: H / 2 }; for (let i = 0; i < 6; i++) units.push(unit('soldier', true, hub.x + rnd(-30, 30), hub.y + rnd(-30, 30))); group(); group(); }
function group() {
  const mine = units.filter(u => u.mine).length, top = Math.min(HARD.length, 2 + (downs / 9 | 0)), side = Math.random() * 4 | 0;
  const x = side === 0 ? -40 : side === 1 ? W + 40 : rnd(0, W), y = side === 2 ? -30 : side === 3 ? H + 40 : rnd(0, H);
  let k = HARD[Math.random() * top | 0]; if (k === 'giant' && mine < 26) k = 'tank';
  const n = k === 'giant' ? 1 : Math.round(rnd(2, 3 + Math.min(11, mine * .28)));
  const gx = rnd(.12, .88) * W, gy = rnd(.16, .9) * H; for (let i = 0; i < n; i++) { const u = unit(k, false, x + rnd(-26, 26), y + rnd(-26, 26)); u.gx = gx; u.gy = gy; units.push(u); }
}
function step(dt) {
  clock += dt; const mine = units.filter(u => u.mine && !u.out), foes = units.filter(u => !u.mine && !u.out);
  if (!play && mine.length) { const f = foes.reduce((a, b) => !a || Math.hypot(b.x - hub.x, b.y - hub.y) < Math.hypot(a.x - hub.x, a.y - hub.y) ? b : a, null); if (f) aim = { x: f.x, y: f.y }; }
  const dx = aim.x - hub.x, dy = aim.y - hub.y, d = Math.hypot(dx, dy), v = Math.min(d * 5, 235); if (d > 2) { hub.x += dx / d * v * dt; hub.y += dy / d * v * dt; }
  const spread = 16 * Math.sqrt(mine.length + 1);
  for (const u of units) {
    if (u.out) { u.out += dt; continue; }
    const [, dmg, pace] = KIND[u.k], others = u.mine ? foes : mine, big = u.k === 'giant'; let foe = null, best = u.mine ? 74 : 150;
    for (const o of others) { const q = Math.hypot(o.x - u.x, o.y - u.y) - (o.k === 'giant' ? 22 : 0); if (q < best) { best = q; foe = o; } }
    let tx, ty; if (foe) { tx = foe.x; ty = foe.y; } else if (u.mine) { tx = hub.x + u.sx * spread; ty = hub.y + u.sy * spread * .72; } else { tx = u.gx + u.sx * 26 + Math.sin(clock * .5 + u.sx) * 30; ty = u.gy + u.sy * 22; }
    const reach = big ? 56 : 31, ex = tx - u.x, ey = ty - u.y, e = Math.hypot(ex, ey), sp = (u.mine ? 205 : foe ? 92 : 58) * pace; u.walk = 0;
    if (e > (foe ? reach : 5)) { const go = Math.min(sp * dt, e); u.x += ex / e * go; u.y += ey / e * go; u.walk = 1; if (Math.abs(ex) > 3) u.flip = ex < 0; }
    for (const o of u.mine ? mine : foes) if (o !== u) { const px = u.x - o.x, py = u.y - o.y, p = Math.hypot(px, py) || 1, min = big || o.k === 'giant' ? 44 : 24; if (p < min) { u.x += px / p * (min - p) * .3; u.y += py / p * (min - p) * .3; } }
    u.cd -= dt; u.bump = Math.max(0, u.bump - dt * 5);
    if (foe && best < reach && u.cd <= 0) { u.cd = big ? 1.4 : .7; u.bump = 1; u.lx = Math.sign(foe.x - u.x); const near = others.filter(o => Math.hypot(o.x - u.x, o.y - u.y) < 60).length, pals = (u.mine ? mine : foes).filter(o => Math.hypot(o.x - u.x, o.y - u.y) < 60).length;
      for (const o of big ? others.filter(o => Math.hypot(o.x - u.x, o.y - u.y) < 62) : [foe]) { o.hp -= dmg * (u.mine ? 1.25 : 1) * (pals > near ? 1.3 : 1); o.hurt = .12; if (o.hp <= 0 && !o.out) { o.out = .001; if (!o.mine) downs++; if (play) sfx('fall', .25); } } }
    if (u.hurt > 0) u.hurt -= dt;
    u.y = u.mine ? Math.max(34, Math.min(H - 4, u.y)) : u.y; u.hop += dt * (u.walk ? 11 : 3);
  }
  for (const u of units) if (u.out > .8 && !u.done) { u.done = 1; if (!u.mine && mine.length < 90 && Math.random() < .55) { const r = unit(u.k, true, u.x, u.y); r.rise = 1; units.push(r); if (play) sfx('rise', .22); } }
  units = units.filter(u => u.out < 1.1);
  if (clock > next && foes.length < 60) { group(); next = clock + rnd(1.3, 2.6); }
  if (!mine.length && !over) { over = clock; if (play) stop(`Todos caíram. Você derrubou ${downs}.`, 'Tentar de novo'); else setTimeout(reset, 900); }
  if (!play && mine.length > 55) reset();
  $('#n-bando').textContent = mine.length; $('#n-queda').textContent = downs;
}
function paint() {
  cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
  for (const [x, y, r, a] of props) { cx.fillStyle = 'rgb(20 28 18/.55)'; cx.beginPath(); cx.ellipse(x, y + 3, r * 2.2, r * .7, 0, 0, 7); cx.fill(); cx.strokeStyle = '#6f8a4c'; cx.lineWidth = 3; cx.beginPath(); for (let i = -1; i < 2; i++) { cx.moveTo(x + i * 4, y); cx.quadraticCurveTo(x + i * 6, y - r, x + i * 9 + Math.sin(clock * 1.6 + a) * 3, y - r * 1.7); } cx.stroke(); }
  if (play) { cx.strokeStyle = 'rgb(141 255 63/.55)'; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(aim.x, aim.y, 15 + Math.sin(clock * 5) * 2, 7, 0, 0, 7); cx.stroke(); }
  units.sort((a, b) => a.y - b.y);
  for (const u of units) {
    const m = map[(u.mine ? 'mine-' : 'foe-') + u.k]; if (!m) continue; const r = u.k === 'giant' ? 38 : u.k === 'knight' ? 20 : 17, hop = Math.abs(Math.sin(u.hop)) * (u.walk ? 1 : .2);
    const up = u.rise ? Math.min(1, (clock - u.born) / .45) : 1; let tall = (.9 + hop * .2) * up; cx.fillStyle = 'rgb(0 0 0/.35)'; cx.beginPath(); cx.ellipse(u.x, u.y, r * 1.1, r * .36, 0, 0, 7); cx.fill();
    cx.save(); cx.translate(u.x + (u.lx || 0) * u.bump * 11, u.y - hop * r * .45); if (u.out) { cx.rotate(Math.min(1, u.out * 5) * 1.45 * (u.flip ? 1 : -1)); cx.globalAlpha = Math.max(0, 1.6 - u.out * 1.6); }
    cx.scale(r * (u.flip ? -1 : 1) * (1 + (1 - Math.min(1, tall)) * .5), r * Math.max(.05, tall)); if (u.hurt > 0) cx.filter = 'brightness(2)'; cx.drawImage(sheet, m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7]); cx.restore();
  }
}
function stop(say, label) { play = false; arena.classList.remove('jogando'); $('#sair').hidden = true; $('#fala').textContent = say; $('#comecar').textContent = label; }
$('#comecar').onclick = () => { play = true; arena.classList.add('jogando'); $('#sair').hidden = false; reset(); sfx('sino'); };
$('#sair').onclick = () => stop(`Bando de ${$('#n-bando').textContent}. Nada mau.`, 'Jogar de novo');
const follow = e => { if (!play) return; const r = cv.getBoundingClientRect(); aim = { x: Math.max(10, Math.min(W - 10, e.clientX - r.x)), y: Math.max(30, Math.min(H - 6, e.clientY - r.y)) }; };
cv.addEventListener('pointermove', follow); cv.addEventListener('pointerdown', follow);
new IntersectionObserver(([x]) => { const was = seen; seen = x.isIntersecting; if (seen && !was) { let last = performance.now(); requestAnimationFrame(function f(now) { if (!seen) return; const dt = Math.min(.04, (now - last) / 1000); last = now; if (sheet) { if (!calm || play) step(dt); paint(); } requestAnimationFrame(f); }); } }).observe(arena);
let wide = 0; addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; size(); if (!play) reset(); });

/* ---------- campanha: três batidas derrubam o guardião e a ponta dele acende na coroa ---------- */
const BOSSES = [['O Espantalho', 'Vila', 'Aqui morava um lavrador que tinha medo do rei.', 'Bater nele não adianta: ele só tem medo de fogo.'], ['O Verme das Dunas', 'Deserto', 'Ele é cego, mas ouve os seus passos na areia.', 'Não fique parado: a sombra no chão mostra onde ele vai cair.'], ['A Hidra do Brejo', 'Pântano', 'São três irmãs em um corpo só. Se uma cai, as outras levantam ela.', 'Deixe as três cabeças no chão ao mesmo tempo.'], ['O Coveiro Eterno', 'Cemitério', 'Ele vigia uma cova. Não pergunte de quem é.', 'Quando ele virar uma pilha de ossos, fique em cima da caveira até ela quebrar.'], ['O Velho da Montanha', 'Montanha', 'O peito dele é de gelo. Espada e flecha não machucam.', 'Barril, bomba e golem de pedra machucam.'], ['O Rei Sem Rosto', 'Castelo', 'Ele se senta num trono que não é dele.', 'O escudo segura tudo pela frente: bata nas costas.'], ['O Que Dorme', 'Campo', 'Nenhum vivo voltou daqui. Sorte sua: você já morreu.', 'O resto, só no jogo.']];
const FROST = ['#cdf3ff', '#7fd4ff', '#fff'], CROWN = ['#ffd21f', '#ff8a1f', '#8dd81f', '#8f7bff', '#5fe3ff', '#ff4a2f'];
let boss = 0, blows = 0; const beaten = new Set();
$('#coroa').innerHTML = CROWN.map((_, i) => `<img src="img/coroa.webp" alt="" style="--i:${i}">`).join('');
$('#fila').innerHTML = BOSSES.map((b, i) => `<button type="button" data-i="${i}" aria-label="${i === 6 ? 'Trancado' : b[0]}"><img src="img/chefe-${i}-0.webp" width="110" height="110" loading="lazy" alt=""><b>${b[1]}</b></button>`).join('');
function face(i, quiet) {
  boss = i; blows = 0; const b = BOSSES[i], art = $('#chefe'); art.src = `img/chefe-${i}-0.webp`; art.alt = b[0]; art.className = beaten.has(i) ? 'caido' : ''; $('#quem').textContent = b[0]; $('#conta').textContent = b[2]; $('#dica').textContent = b[3];
  $$('#fila button').forEach((x, k) => x.setAttribute('aria-current', k === i)); if (!quiet) { replay(art, 'pula'); sfx('press'); if (innerWidth <= 860) $('#guarda').scrollIntoView({ block: 'center' }); }
}
$('#fila').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (i === 6 && beaten.size < 6) { replay(b, 'balanca'); sfx('tick'); $('#porta').textContent = `Ainda faltam ${6 - beaten.size} ${beaten.size === 5 ? 'ponta' : 'pontas'}.`; return; } face(i); };
$('#alvo').onclick = () => {
  const art = $('#chefe'), r = art.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
  if (boss === 6) { replay(art, 'coice'); burst(x, y, 20, ['#8dff3f', '#2f6b4a', '#1d1420']); sfx('boom'); return; }
  if (beaten.has(boss)) { replay(art, 'balanca'); sfx('hover'); return; }
  if (++blows < 3) { replay(art, 'coice'); burst(x, y, 12, boss === 4 ? FROST : [...WOODS, CROWN[boss]]); sfx('hit'); return; }
  beaten.add(boss); art.classList.add('caido'); burst(x, y, 40, [...BONE, CROWN[boss]], 420, 7); sfx('slam'); setTimeout(() => sfx('magic'), 260);
  $(`#fila [data-i="${boss}"]`).classList.add('vencido'); const slice = $$('#coroa img')[boss]; slice.classList.add('acesa'); const n = beaten.size; $('#pontas').textContent = `${n} / 6`; $('#coroa').setAttribute('aria-label', `Coroa com ${n} de 6 pontas`);
  $('#porta').textContent = n < 6 ? `Uma ponta acendeu na coroa. ${POWERS[11 + boss][1]}: o poder agora é seu.` : 'A coroa está inteira. Alguma coisa se mexeu no lago.'; if (n === 6) { const last = $('#fila [data-i="6"]'); last.classList.add('aberto'); last.setAttribute('aria-label', BOSSES[6][0]); setTimeout(() => sfx('sino'), 700); }
};
face(0, true);

/* ---------- livro: as duas primeiras páginas, com o texto do jogo ---------- */
const PAGES = ['A coroa de seis pontas. No fundo do lago mora um monstro: O Que Dorme. Quem ouve a voz dele enlouquece. Só uma coisa fazia o monstro dormir: a coroa do rei dos mortos.', 'Os seis ladrões. Seis vivos tinham medo do rei. Eles quebraram a coroa, o rei caiu, e cada um fugiu com uma ponta. A voz do lago fez deles monstros. Esta noite, na Vila, você se levanta: só ossos, sem lembrar quem é. Junte as seis pontas antes que O Que Dorme acorde.'];
let leaf = 0; const tome = $('#tomo img'); tome.alt = $('#texto-tomo').textContent = PAGES[0];
$('#tomo').onclick = () => { leaf = 1 - leaf; tome.src = `img/livro-${leaf}.webp`; tome.alt = $('#texto-tomo').textContent = PAGES[leaf]; replay($('#tomo'), 'folheia'); sfx('press'); $('#diz-tomo').textContent = leaf ? 'As outras páginas você ganha a cada chefe, no jogo.' : 'Toque no livro para virar a página.'; };

/* ---------- poderes ---------- */
const POWERS = [['fogo', 'Bola de fogo', 'cai do céu e queima quem estiver no círculo', '#ff8a1f', 'boom'], ['gelo', 'Círculo de gelo', 'deixa os inimigos quase parados', '#7fd4ff', 'magic'], ['raio', 'Raio dos mortos', 'pula de inimigo em inimigo', '#8dff3f', 'shot'], ['redemoinho', 'Redemoinho', 'puxa os inimigos para o meio', '#b9c7d8', 'magic'], ['corvos', 'Bando de corvos', 'giram em volta do bando e bicam quem chega perto', '#5b4a78', 'hover'], ['muro', 'Muro de ossos', 'ninguém passa e flecha não atravessa', '#f4e6c6', 'slam'], ['grito', 'Grito do além', 'todos em volta fogem de medo', '#c08bff', 'magic'], ['veu', 'Véu da noite', 'seu bando some e passa sem ninguém ver', '#7a2f7e', 'hover'], ['pressa', 'Pés de vento', 'seu bando corre muito mais', '#37d6c0', 'press'], ['escudo', 'Escudo de ossos', 'seu bando aguenta bem mais', '#e8dab8', 'hit'], ['cova', 'Chamado da cova', 'soldados saem do chão ao seu lado', '#8dff3f', 'rise'], ['foice', 'Foice da colheita', 'gira em volta do bando e corta quem estiver perto', '#ffd21f', 'slam'], ['bote', 'Bote do verme', 'o verme sai do chão e engole quem estiver no círculo', '#ff8a1f', 'boom'], ['veneno', 'Poça da hidra', 'uma poça de veneno fere e segura quem pisa nela', '#8dd81f', 'bolha'], ['enterro', 'Hora do enterro', 'por alguns segundos, quem cai levanta na hora do seu lado', '#8f7bff', 'rise'], ['avalanche', 'Bola de neve', 'rola para onde você mirar, cresce e congela quem atropela', '#5fe3ff', 'slam'], ['ordem', 'Ordem do rei', 'os mais fracos dentro do círculo passam para o seu lado', '#ff4a2f', 'sino'], ['abraco', 'Abraço do lago', 'tentáculos seguram e esmagam quem estiver no círculo', '#8dff3f', 'boom']];
const jar = (p, i) => `<button type="button" data-i="${i}" aria-label="${p[1]}"><img src="img/poder-${p[0]}.webp" height="200" width="200" loading="lazy" alt=""></button>`; // os onze primeiros vêm nas cartas; os sete do fim, dos chefes
$('#poderes').innerHTML = POWERS.map(jar).slice(0, 11).join(''); $('#poderes-chefe').innerHTML = POWERS.map(jar).slice(11).join('');
$('#poderes').onclick = $('#poderes-chefe').onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = POWERS[b.dataset.i], r = b.getBoundingClientRect(); replay(b, 'pula'); burst(r.x + r.width / 2, r.y + r.height / 2, 26, [p[3], '#fff', p[3]], 380, 6); sfx(p[4]); e.currentTarget.nextElementSibling.innerHTML = `<b>${p[1]}:</b> ${p[2]}.`; };

/* ---------- monstruário ---------- */
const found = new Set(), by = {};
function reveal(id) { found.add(id); const b = $(`.bicho[data-id=${id}]`); b.classList.add('achado'); b.setAttribute('aria-label', by[id].nome); $('#achados').textContent = `${found.size} / ${beasts.length}`; }
function show(id, quiet) {
  const b = by[id], fresh = !found.has(id); reveal(id); $$('.bicho').forEach(x => x.setAttribute('aria-current', x.dataset.id === id));
  const line = (n, v, k, c, say) => `<dt>${n}</dt><dd><i style="--v:${Math.max(4, Math.min(100, k * 100))}%;--c:${c}"></i></dd><dd>${say ?? v}</dd>`;
  const row = (t, l) => l.length ? `<p class="contra">${t} ${l.map(x => `<button type="button" data-ir="${x}" title="${by[x].nome}" aria-label="${by[x].nome}"><img src="img/m-${x}.webp" alt=""></button>`).join('')}</p>` : '';
  $('#ficha').innerHTML = `<img class="pula" src="img/m-${id}.webp" height="320" width="300" alt="${b.nome}"><h3>${b.nome}</h3><p>${b.texto}</p><dl class="numeros">${line('Força', b.forca, b.forca / 5, '#7a2f7e', b.forca + ' de 5')}${line('Vida', b.vida, Math.sqrt(b.vida / 2600), '#c8453a')}${line('Dano', b.dano, b.dano / 24, '#d8872c')}${line('Velocidade', b.vel, b.vel / 140, '#4c8f28', b.vel + '%')}</dl>${row('Vence', b.vence)}${row('Teme', b.teme)}`;
  const art = $('#ficha>img'); art.onclick = () => { replay(art, 'pula'); sfx('hover'); };
  if (!quiet) { sfx(fresh ? 'rise' : 'hover'); if (fresh) { const r = $(`.bicho[data-id=${id}]`).getBoundingClientRect(); burst(r.x + r.width / 2, r.y + r.height / 2, 14, BONE); } if (innerWidth <= 860) $('#ficha').scrollIntoView({ block: 'center' }); }
}
$('#ficha').onclick = e => { const b = e.target.closest('[data-ir]'); if (b) show(b.dataset.ir); };
$('#todos').onclick = e => { beasts.forEach((b, i) => setTimeout(() => { reveal(b.id); if (i % 3 === 0) sfx('tick'); }, i * 45)); e.target.parentElement.remove(); };

/* ---------- regiões ---------- */
const PLACES = [['Cemitério', 1, 'Fantasmas atravessam pedra e muro. A carpideira grita e o bando corre.', ['ghost', 'mourner', 'healer']], ['Castelo', 2, 'Ruínas de gente dura: o cavaleiro atropela em linha reta e a bandeira protege quem está perto.', ['knight', 'bearer', 'bomber']], ['Pântano', 3, 'A água atrasa todo mundo, menos o afogado. Cuidado com a língua do sapo.', ['drowned', 'frog', 'witch']], ['Vila', 4, 'Bando numeroso e barato. O taberneiro molha o chão e quem pisa escorrega.', ['peasant', 'butcher', 'taverner']], ['Deserto', 5, 'Gente ligeira que atira de longe. O escorpião espera enterrado na areia.', ['bandit', 'crossbow', 'scorpion']], ['Montanha', 6, 'Poucos inimigos e muita neve. O golem mora aqui, e lâmina quase não o fere.', ['golem', 'bomber']]];
function place(i, quiet) {
  const [name, pic, text, folk] = PLACES[i], f = $('#foto'), src = `img/regiao-${pic}.webp`; $$('#placas button').forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
  f.style.opacity = 0; const next = new Image(); next.onload = () => { f.src = src; f.alt = `Região ${name} no jogo`; f.style.opacity = 1; }; next.src = src;
  $('#nome-regiao').textContent = name; $('#texto-regiao').textContent = text;
  $('#moradores').innerHTML = folk.map(k => `<button type="button" data-k="${k}"><img class="pula" src="img/m-${k}.webp" width="300" height="320" alt=""><br>${by[k].nome}</button>`).join(''); if (!quiet) sfx('press');
}
$('#moradores').onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = b.getBoundingClientRect(); burst(r.x + r.width / 2, r.y + 60, 12, BONE); show(b.dataset.k); $('#ficha').scrollIntoView({ block: 'center' }); };

/* ---------- domínio: cada ponto do mapa é da torre mais perto, como no jogo ---------- */
const SPOTS = [[75, 300, 1], [525, 300, 2], [102, 102], [300, 90], [504, 96], [198, 198], [408, 198], [300, 300], [198, 402], [402, 402], [108, 528], [300, 504], [504, 498]];
const cells = SPOTS.map((a, i) => { let p = [[12, 12], [588, 12], [588, 588], [12, 588]]; SPOTS.forEach((b, j) => { if (i === j) return; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], f = q => (q[0] - mx) * nx + (q[1] - my) * ny, out = []; p.forEach((q, k) => { const r = p[(k + 1) % p.length], u = f(q), v = f(r); if (u <= 0) out.push(q); if (u < 0 !== v < 0) { const t = u / (u - v); out.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]); } }); p = out; }); return p; });
const areaOf = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2), areas = cells.map(areaOf), whole = areas.reduce((a, b) => a + b);
const touch = (i, j) => cells[i].filter(a => cells[j].some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < 2)).length > 1;
let owner = SPOTS.map(s => s[2] || 0), left = 0, tick;
const TOWER = 'M-13 16V-6h-4v-12h8v5h5v-5h8v5h5v-5h8v12h-4v22z', CASTLE = 'M-27 20v-38h9v7h8v-7h9v7h8v-7h9v7h8v-7h9v38H7V8a7 7 0 0 0-14 0v12z';
$('#terras').innerHTML = cells.map((p, i) => `<polygon class="terra" data-i="${i}" tabindex="0" role="button" points="${p.map(q => q.map(Math.round)).join(' ')}"/><path class="marco" transform="translate(${SPOTS[i][0]} ${SPOTS[i][1]}) scale(1.25)" d="${SPOTS[i][2] ? CASTLE : TOWER}"/>`).join('');
const land = w => owner.reduce((s, o, i) => s + (o === w ? areas[i] : 0), 0) / whole;
function draw() { $$('.terra').forEach((t, i) => { t.setAttribute('class', 'terra' + ['', ' meu', ' dele'][owner[i]]); t.setAttribute('aria-label', (SPOTS[i][2] ? 'Castelo' : 'Torre') + [' livre', ' sua', ' do rival'][owner[i]]); }); const [a, b] = $$('#barra i'); a.style.width = land(1) * 100 + '%'; b.style.width = land(2) * 100 + '%'; $('#tempo').textContent = '0:' + String(Math.ceil(left)).padStart(2, '0'); }
const say = t => $('#aviso-mapa').textContent = t;
function take(i, who) { owner[i] = who; draw(); }
const near = (i, who) => owner.some((o, j) => o === who && touch(i, j));
let ready = 0;
function claim(t) {
  const i = +t.dataset.i, r = t.getBoundingClientRect(); if (left <= 0) { begin(); }
  if (SPOTS[i][2]) return say(SPOTS[i][2] === 1 ? 'Esse é o seu castelo.' : 'O castelo dele não cai tão fácil. Tome as torres.');
  if (owner[i] === 1) return say('Essa torre já é sua.'); if (!near(i, 1)) return say('Longe demais. Tome uma vizinha antes.');
  if (performance.now() < ready) return say('O bando ainda está marchando.'); ready = performance.now() + (owner[i] ? 1300 : 750);
  take(i, 1); burst(r.x + r.width / 2, r.y + r.height / 2, 18, ['#8dff3f', '#f4e6c6', '#6fce34']); sfx('slam', .4); say('Torre tomada!');
}
function begin() { owner = SPOTS.map(s => s[2] || 0); left = 20; ready = 0; draw(); clearInterval(tick); let n = 0; say('Valendo!'); tick = setInterval(() => { left -= .25; n++; if (n % 5 === 0) { const all = owner.map((o, i) => i).filter(i => !SPOTS[i][2] && owner[i] !== 2 && near(i, 2)), free = all.filter(i => !owner[i]); if (all.length) take(pick(free.length && Math.random() < .7 ? free : all), 2); } if (left <= 0) { clearInterval(tick); left = 0; const a = Math.round(land(1) * 100), b = Math.round(land(2) * 100); say(a > b ? `Você venceu: ${a}% contra ${b}%.` : a < b ? `O rival venceu: ${b}% contra ${a}%.` : 'Empate!'); sfx(a > b ? 'coin' : 'fall'); $('#disputar').textContent = 'Disputar de novo'; } draw(); }, 250); }
$('#terras').addEventListener('click', e => { const t = e.target.closest('.terra'); if (t) claim(t); });
$('#terras').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.terra')) { e.preventDefault(); claim(e.target); } });
$('#disputar').onclick = () => { begin(); sfx('sino'); $('.mesa').scrollIntoView({ block: 'center' }); }; draw(); $('#tempo').textContent = '0:20';

/* ---------- download ---------- */
$$('[data-pacote]').forEach(a => a.addEventListener('click', () => { const art = a.closest('article'), r = art.querySelector('.portao').getBoundingClientRect(); art.classList.add('aberto'); burst(r.x + r.width / 2, r.y + r.height * .7, 30, [...BONE, ...WOODS], 420, 7); sfx('boom'); }));
const put = (k, v) => $$(`[data-v=${k}]`).forEach(e => e.textContent = v);
fetch('versao.json', { cache: 'no-cache' }).then(r => r.json()).then(v => { put('versao', v.versao); put('novidades', v.novidades.pt); for (const k of ['windows', 'android']) put(k, Math.round(v[k].tamanho / 1e6) + ' MB.'); }).catch(() => {});

fetch('dados.json').then(r => r.json()).then(d => {
  map = d.folha; beasts = d.bichos; beasts.forEach(b => by[b.id] = b); const i = new Image(); i.onload = () => { sheet = i; }; i.src = 'img/folha.webp';
  $('#grade').innerHTML = beasts.map(b => `<button type="button" class="bicho" data-id="${b.id}" aria-label="Desconhecido"><img src="img/m-${b.id}.webp" loading="lazy" alt="" width="90" height="96"></button>`).join('');
  $('#grade').onclick = e => { const b = e.target.closest('.bicho'); if (b) show(b.dataset.id); };
  $('#placas').innerHTML = PLACES.map((p, k) => `<button type="button" class="tabua" role="tab">${p[0]}</button>`).join('');
  const tabs = $$('#placas button'); tabs.forEach((b, k) => { b.onclick = () => place(k); b.onkeydown = e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { const j = (k + n + tabs.length) % tabs.length; place(j); tabs[j].focus(); } }; });
  ['soldier', 'archer', 'giant'].forEach(reveal); show('soldier', true); place(0, true);
});
wide = innerWidth; size(); reset();
