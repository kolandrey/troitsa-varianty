// Звонница из 7 колоколов: рисует колокола в [data-bells], звонит по нажатию и кнопками звона.
(() => {
  const W = [6, 15, 66, 312, 104, 20, 8];
  // висят слева направо от меньшего к большему (номера колоколов и звоны не меняются)
  const ORDER = W.map((w, i) => i).sort((a, b) => W[a] - W[b]);
  const st = document.createElement('style');
  st.textContent = `.bl{cursor:pointer;-webkit-tap-highlight-color:transparent}.bl svg{transform-origin:50% 0;transition:filter .3s}.bl:hover svg{filter:brightness(1.12)}
  .bl.ring svg{animation:blSwing .9s cubic-bezier(.3,.7,.4,1)}@keyframes blSwing{15%{rotate:14deg}40%{rotate:-9deg}62%{rotate:5deg}80%{rotate:-2deg}100%{rotate:0deg}}`;
  document.head.appendChild(st);
  const boxes = [...document.querySelectorAll('[data-bells]')];
  boxes.forEach(box => {
    const k = +box.dataset.k || 26;
    box.innerHTML = ORDER.map(i => { const w = W[i];
      const c = Math.cbrt(w), wd = k * c, rope = (7 - c) * k * .6 + 10;
      return `<div class="bl" data-i="${i}" title="Позвонить"><i style="height:${rope}px"></i><svg width="${wd}" viewBox="0 0 100 112"><defs><linearGradient id="b${i}" x1="0" x2="1"><stop offset="0" stop-color="var(--b1)"/><stop offset=".32" stop-color="var(--b2)"/><stop offset=".58" stop-color="var(--b3)"/><stop offset="1" stop-color="var(--b4)"/></linearGradient></defs><path d="M43 3h14v10H43z" fill="var(--b4)"/><path d="M50 12C31 14 25 40 23 70C22 84 17 92 7 100H93C83 92 78 84 77 70C75 40 69 14 50 12Z" fill="url(#b${i})"/><path d="M9 98H91" stroke="var(--b2)" stroke-width="1.6" opacity=".7"/><path d="M27 72H73M30 64H70" stroke="var(--b4)" stroke-width="1" opacity=".5"/><circle cx="50" cy="104" r="5.5" fill="var(--b4)"/></svg></div>`;
    }).join('');
  });
  if (!boxes.length) return;

  // звук: колокольные обертоны + эхо
  let ac, out;
  const audio = () => {
    if (ac) { ac.state === 'suspended' && ac.resume(); return ac; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const master = ac.createGain(); master.gain.value = .5;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14;
    const rev = ac.createConvolver(), len = ac.sampleRate * 3, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    rev.buffer = ir; const wet = ac.createGain(); wet.gain.value = .3;
    out = ac.createGain(); out.connect(master); out.connect(rev); rev.connect(wet); wet.connect(master); master.connect(comp); comp.connect(ac.destination);
    return ac;
  };
  const PART = [[.5, .45, 1.3], [1, .8, 1], [1.19, .5, .8], [1.5, .22, .6], [2, .62, .55], [2.52, .28, .35], [3.01, .16, .25], [4.07, .08, .15]];
  const strike = (i, when = 0, vel = 1) => {
    const ctx = audio(), w = W[i], c = Math.cbrt(w), f = 196 * Math.cbrt(312 / w), t = ctx.currentTime + when, D = 2.2 + 6 * c / 6.78, big = w > 50;
    const g0 = ctx.createGain(); g0.gain.value = vel * (.35 + .1 * c / 6.78); g0.connect(out);
    const parts = big ? PART : PART.slice(1, 6);
    for (const [r, a, dk] of parts) for (const det of big && r <= 2 ? [0, .6 + r * .3] : [0]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * r + det;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * (det ? .35 : 1) / parts.length * 3, t + .004);
      g.gain.exponentialRampToValueAtTime(.0008, t + D * dk);
      o.connect(g); g.connect(g0); o.start(t); o.stop(t + D * dk + .05);
    }
    setTimeout(() => document.querySelectorAll(`.bl[data-i="${i}"]`).forEach(el => { el.classList.remove('ring'); void el.offsetWidth; el.classList.add('ring'); }), when * 1000);
  };
  document.addEventListener('pointerdown', e => { const b = e.target.closest('.bl'); if (b) { e.preventDefault(); strike(+b.dataset.i); } });

  // звоны по кнопкам
  const PEALS = {
    'Красный': () => { const pat = { 3: 'x...............', 4: '........x.......', 2: '....x.......x...', 1: '..x...x...x...x.', 5: '...x...x...x...x', 0: 'x.xx.x.xx.x.xx.x', 6: '.x..x.x..x.x..x.' }, s = [];
      for (let bar = 0; bar < 5; bar++) for (const [b, p] of Object.entries(pat)) for (let k = 0; k < 16; k++) if (p[k] === 'x') s.push([(bar * 16 + k) * .17, +b]);
      s.push([80 * .17, 3]); return s; },
    'Благовест': () => Array.from({ length: 7 }, (_, k) => [k * 3.2, 3]),
    'Перебор': () => [[0, 0], [1.3, 6], [2.6, 1], [3.9, 5], [5.2, 2], [6.5, 4], [7.8, 3], ...[0, 1, 2, 3, 4, 5, 6].map(b => [10, b])],
  };
  let timer = null;
  document.querySelectorAll('a,button').forEach(btn => {
    const key = Object.keys(PEALS).find(k => btn.textContent.includes(k)); if (!key) return;
    btn.addEventListener('click', e => {
      e.preventDefault(); clearTimeout(timer); audio();
      const seq = PEALS[key]().sort((a, b) => a[0] - b[0]), t0 = performance.now(); let idx = 0;
      const pump = () => { const el = (performance.now() - t0) / 1000; while (idx < seq.length && seq[idx][0] < el + .25) { const [t, b] = seq[idx++]; strike(b, Math.max(0, t - el), b === 3 ? 1 : .8); } if (idx < seq.length) timer = setTimeout(pump, 100); };
      pump();
    });
  });
})();
