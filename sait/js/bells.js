// Звонница: семь колоколов в #bells (висят от меньшего к большему), звук и звоны.
(() => {
  const box = document.getElementById('bells');
  if (!box) return;

  // колокола храма по летописи; i — номер в описании, w — вес в пудах
  const BELLS = [
    { name: 'Дискант', w: 6 }, { name: 'Подзвонный', w: 15 }, { name: 'Будничный (ночной тенор)', w: 66 },
    { name: 'Большой', w: 312, note: '312 пудов 18 фунтов' }, { name: 'Полиелейный (баритон)', w: 104 },
    { name: 'Подзвонный', w: 20 }, { name: 'Дискант', w: 8 },
  ];
  const ORDER = BELLS.map((_, i) => i).sort((a, b) => BELLS[a].w - BELLS[b].w);
  const pud = n => n % 10 === 1 && n % 100 !== 11 ? 'пуд' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'пуда' : 'пудов';

  box.innerHTML = ORDER.map((i, pos) => {
    const b = BELLS[i], c = Math.cbrt(b.w);
    return `<button class="bell" data-i="${i}" style="--w:calc(var(--k) * ${c.toFixed(2)});--rope:calc(var(--k) * ${((7 - c) * .55 + .5).toFixed(2)})" aria-label="${b.name}, ${b.note || b.w + ' ' + pud(b.w)}. Клавиша ${pos + 1}" title="${b.name} · ${b.w} ${pud(b.w)}">
      <span class="rope"></span>
      <svg viewBox="0 0 100 112" aria-hidden="true"><defs><linearGradient id="bz${i}" x1="0" x2="1"><stop offset="0" stop-color="#6b4512"/><stop offset=".3" stop-color="#f3d48c"/><stop offset=".56" stop-color="#c38b2c"/><stop offset="1" stop-color="#4a300a"/></linearGradient></defs>
        <path d="M42 3h16v10H42z" fill="#4a300a"/><path d="M50 12C30 14 24 40 22 70C21 84 16 92 6 100H94C84 92 79 84 78 70C76 40 70 14 50 12Z" fill="url(#bz${i})"/>
        <path d="M8 98H92" stroke="#fff1c4" stroke-width="2" opacity=".6"/><path d="M27 72H73M30 64H70" stroke="#4a300a" stroke-width="1.2" opacity=".45"/><path d="M33 34Q50 28 67 34" stroke="#fff1c4" stroke-width="1.2" fill="none" opacity=".5"/>
        <circle cx="50" cy="104" r="6" fill="#3a2608"/></svg>
      <span class="n">${b.w}</span></button>`;
  }).join('');
  const elOf = i => box.querySelector(`.bell[data-i="${i}"]`);

  /* ---------- звук ---------- */
  // Русский колокол: гул (½), основной тон, малая терция, квинта, октава и неровные верхние обертоны.
  // Каждый обертон звучит парой близких частот — отсюда живое «плавание» звука.
  const PARTS = [ // [отношение, громкость, длительность]
    [.5, .55, 1.6], [1, .8, 1.15], [1.19, .55, .9], [1.5, .25, .7], [2, .6, .6],
    [2.52, .3, .42], [2.67, .22, .38], [3.01, .2, .3], [3.32, .12, .26], [4.07, .1, .2], [4.47, .07, .17], [5.4, .05, .12],
  ];
  let ac, bus, rnd = 1;
  const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  const audio = () => {
    if (ac) { ac.state === 'suspended' && ac.resume(); return ac; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const sr = ac.sampleRate;
    // эхо сельской площади: ранние отражения от стен + долгий хвост, левый и правый каналы разные
    const len = sr * 4.5, ir = ac.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6) * .55;
      for (const [ms, g] of [[23, .5], [41, .38], [67, .3], [95, .22], [131, .16]]) { const k = Math.floor((ms + ch * 7) * sr / 1000); d[k] += g; d[k + 1] -= g * .6; }
    }
    const rev = ac.createConvolver(); rev.buffer = ir;
    const revLp = ac.createBiquadFilter(); revLp.type = 'lowpass'; revLp.frequency.value = 4200;
    const wet = ac.createGain(); wet.gain.value = .42;
    const air = ac.createBiquadFilter(); air.type = 'lowpass'; air.frequency.value = 9000; // воздух съедает верх
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .4;
    const master = ac.createGain(); master.gain.value = .7;
    bus = ac.createGain();
    bus.connect(air); air.connect(master); bus.connect(rev); rev.connect(revLp); revLp.connect(wet); wet.connect(master);
    master.connect(comp); comp.connect(ac.destination);
    // у каждого колокола свой «характер»: обертоны чуть сдвинуты
    BELLS.forEach((b, i) => { rnd = 1 + i * 977; b.shift = PARTS.map(([r]) => r <= 1 ? 1 : 1 + (rand() - .5) * .022); b.beat = PARTS.map(() => .25 + rand() * 1.4); });
    return ac;
  };
  const strike = (i, when = 0, vel = 1) => {
    const ctx = audio(), b = BELLS[i], c = Math.cbrt(b.w), big = b.w >= 60;
    const f = 150 * Math.cbrt(312 / b.w);                // основной тон: большой ≈ 150 Гц, дискант ≈ 560 Гц
    const T = 2.4 + 14 * Math.pow(c / 6.78, 1.6);         // сколько гудит: дискант ~3 с, большой ~16 с
    const t = ctx.currentTime + when + .005;
    const out = ctx.createGain(); out.gain.value = vel * (.22 + .12 * c / 6.78);
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const pos = ORDER.indexOf(i);
    if (pan) { pan.pan.value = (pos - 3) / 5; out.connect(pan); pan.connect(bus); } else out.connect(bus);
    // яркость удара: сильнее удар — звонче
    const tone = ctx.createBiquadFilter(); tone.type = 'lowpass';
    tone.frequency.setValueAtTime(2500 + 7000 * vel, t); tone.frequency.exponentialRampToValueAtTime(1800 + 1500 * vel, t + 1.2);
    tone.connect(out);
    PARTS.forEach(([r, a, dk], k) => {
      if (!big && r < .9) a *= .35;                       // у малых колоколов гул почти не слышен
      const fr = f * r * b.shift[k]; if (fr > 9500) return;
      const life = T * dk * (r < 1 ? 1 : Math.pow(1 / r, .35));
      for (const det of [0, b.beat[k]]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = fr + det;
        const amp = a * (det ? .45 : 1) * .5;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + .003 + r * .001);
        g.gain.setTargetAtTime(amp * .55, t + .02, .25 * dk);   // быстрый спад после удара
        g.gain.setTargetAtTime(0, t + .3, life / 4.5);           // долгое затухание
        o.connect(g); g.connect(tone); o.start(t); o.stop(t + life + .5);
      }
    });
    // удар языка: металлический щелчок + глухой толчок
    const sr = ctx.sampleRate, nb = ctx.createBuffer(1, sr * .12, sr), nd = nb.getChannelData(0);
    for (let k = 0; k < nd.length; k++) nd[k] = (Math.random() * 2 - 1) * Math.exp(-k / (sr * .012));
    for (const [fq, q, g] of [[f * 6.3, 9, .35 * vel], [f * 8.9, 12, .22 * vel], [f * 1.02, 4, .5]]) {
      const ns = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
      ns.buffer = nb; bp.type = 'bandpass'; bp.frequency.value = Math.min(fq, 12000); bp.Q.value = q; ng.gain.value = g;
      ns.connect(bp); bp.connect(ng); ng.connect(out); ns.start(t);
    }
    setTimeout(() => {
      const el = elOf(i); if (!el) return;
      el.classList.remove('ring'); void el.offsetWidth; el.classList.add('ring');
      const wv = document.createElement('span'); wv.className = 'wave'; el.appendChild(wv); setTimeout(() => wv.remove(), 1700);
    }, when * 1000);
  };

  box.addEventListener('pointerdown', e => { const b = e.target.closest('.bell'); if (b) { e.preventDefault(); strike(+b.dataset.i); } });
  box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const b = e.target.closest('.bell'); if (b) { e.preventDefault(); strike(+b.dataset.i); } } });
  addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = +e.key; if (n >= 1 && n <= 7) { const r = box.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) strike(ORDER[n - 1]); }
  });

  /* ---------- звоны ---------- */
  // номера: 0,6 — дисканты; 1,5 — подзвонные; 2 — будничный; 4 — полиелейный; 3 — большой
  const PEALS = {
    trezvon: () => {
      const tick = .19, pat = { 3: 'x...............', 4: '........x.......', 2: '....x.......x...', 1: '..x...x...x...x.', 5: '...x...x...x...x', 0: 'x.xx.x.xx.x.xx.x', 6: '.x..x.x..x.x..x.' }, s = [];
      for (let bar = 0; bar < 6; bar++) for (const [b, p] of Object.entries(pat)) for (let k = 0; k < 16; k++) if (p[k] === 'x') s.push([(bar * 16 + k) * tick + (Math.random() - .5) * .02, +b, b === '3' ? 1 : .55 + Math.random() * .3]);
      s.push([96 * tick, 3, 1], [96 * tick, 4, .8]); return s;
    },
    blagovest: () => Array.from({ length: 9 }, (_, k) => [k * 4.2, 3, k === 0 ? .7 : 1]),
    perebor: () => [...ORDER.map((b, k) => [k * 1.6, b, .85]), ...ORDER.map(b => [ORDER.length * 1.6 + .5, b, .7])],
  };
  let timer = null, active = null;
  const btns = [...document.querySelectorAll('[data-peal]')];
  const stop = () => { clearTimeout(timer); timer = null; btns.forEach(b => b.classList.remove('on')); active = null; };
  const play = name => {
    audio(); const seq = PEALS[name]().sort((a, b) => a[0] - b[0]), t0 = performance.now(); let idx = 0;
    const pump = () => {
      const el = (performance.now() - t0) / 1000;
      while (idx < seq.length && seq[idx][0] < el + .3) { const [t, b, v] = seq[idx++]; strike(b, Math.max(0, t - el), v); }
      timer = idx < seq.length ? setTimeout(pump, 100) : setTimeout(stop, 5000);
    };
    pump();
  };
  btns.forEach(btn => btn.addEventListener('click', () => {
    const name = btn.dataset.peal, was = active === name; stop();
    if (!was) { active = name; btn.classList.add('on'); play(name); }
  }));
  window.TroitsaBells = { strike, play };
})();
