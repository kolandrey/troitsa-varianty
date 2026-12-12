// Главная: счётчики, престольные праздники, галерея, карта.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- счётчики ---------- */
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; co.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, from = to > 1000 ? 1500 : 0, t0 = performance.now(), dur = 1600;
    const step = t => { const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(from + (to - from) * ease); if (k < 1) requestAnimationFrame(step); };
    if (!reduce) requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => co.observe(el));

  /* ---------- престольные праздники ---------- */
  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MON_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const DOW = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const pascha = y => { // православная Пасха по новому стилю
    const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
    const m = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
    return new Date(y, m - 1, day + 13);
  };
  const addDays = (dt, n) => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + n);
  const feastsOf = y => {
    const p = pascha(y);
    return [
      { n: 'Всех преподобных отцов, в подвиге просиявших', short: 'Всех преподобных', note: 'Суббота сырная, перед Прощёным воскресеньем', d: addDays(p, -50) },
      { n: 'Святителя Николая Чудотворца', short: 'Никола вешний', note: 'Перенесение мощей, «Никола вешний»', d: new Date(y, 4, 22) },
      { n: 'День Святой Троицы', short: 'Троица', note: 'Главный престольный праздник храма', d: addDays(p, 49) },
      { n: 'Великомученика Димитрия Солунского', short: 'Димитрий Солунский', note: 'День памяти', d: new Date(y, 10, 8) },
      { n: 'Святителя Николая Чудотворца', short: 'Никола зимний', note: '«Никола зимний»', d: new Date(y, 11, 19) },
    ];
  };
  const now = new Date(), today0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const all = [...feastsOf(now.getFullYear()), ...feastsOf(now.getFullYear() + 1)].filter(f => f.d >= today0).sort((a, b) => a.d - b.d);
  const next = all[0];
  const fmt = d => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  window.TroitsaFeasts = { next, list: all.slice(0, 5), fmt };
  if (next) {
    const isToday = +next.d === +today0;
    $('#barFeast').textContent = isToday ? `Сегодня праздник: ${next.short}` : `Ближайший праздник: ${fmt(next.d)} — ${next.short}`;
    $('#feastName').textContent = next.n;
    $('#feastDate').textContent = isToday ? 'Сегодня! С праздником!' : `${fmt(next.d)} ${next.d.getFullYear()}, ${DOW[next.d.getDay()]}`;
    $('#feastList').innerHTML = all.slice(0, 5).map((f, i) => `<li class="${i === 0 ? 'next' : ''}"><div class="d">${f.d.getDate()}<small>${MON_SHORT[f.d.getMonth()]}</small></div><div><b>${f.n}</b><span>${f.note}</span></div></li>`).join('');
    const target = next.d.getTime() + 8 * 3600e3;
    const units = { d: 864e5, h: 36e5, m: 6e4, s: 1e3 };
    const tick = () => { let ms = Math.max(0, target - Date.now()); for (const [u, v] of Object.entries(units)) { const n = Math.floor(ms / v); ms -= n * v; $(`[data-u="${u}"]`).textContent = n; } };
    tick(); setInterval(tick, 1000);
  }
  const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  $('#today').href = 'https://azbyka.ru/days/' + iso;
  $('#todayMon').textContent = MON_SHORT[now.getMonth()];
  $('#todayDay').textContent = now.getDate();
  const old = addDays(today0, -13);
  $('#todayOld').textContent = `${DOW[now.getDay()][0].toUpperCase() + DOW[now.getDay()].slice(1)}, ${fmt(old)} по старому стилю.`;

  /* ---------- галерея ---------- */
  const lb = $('#lightbox'), items = $$('#gallery button');
  if (lb && items.length) {
    let cur = 0; const img = $('img', lb), cap = $('figcaption', lb);
    const show = i => { cur = (i + items.length) % items.length; const it = items[cur], im = $('img', it); img.src = im.src; img.alt = im.alt; cap.textContent = it.dataset.cap; };
    const open = i => { show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; $('.lb-close', lb).focus(); };
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; items[cur].focus(); };
    items.forEach((it, i) => it.addEventListener('click', () => open(i)));
    $('.lb-close', lb).onclick = close; $('.lb-prev', lb).onclick = () => show(cur - 1); $('.lb-next', lb).onclick = () => show(cur + 1);
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
    let sx = null; lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    lb.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* ---------- карта грузится, когда до неё долистали ---------- */
  const map = $('#map');
  if (map) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); map.innerHTML = `<iframe src="${map.dataset.src}" title="Карта: село Троица" loading="lazy" allowfullscreen></iframe>`; } }, { rootMargin: '400px' }).observe(map);
})();
