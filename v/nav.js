// Плавающая панель: номер варианта, «все варианты», предыдущий/следующий.
(() => {
  const L = window.VARIANTS = [
    ['soft.html?t=1', '№ 1 · Журнал · терракота'], ['soft.html?t=2', '№ 2 · Журнал · пастель'], ['soft.html?t=3', '№ 3 · Журнал · охра и мёд'],
    ['e.html', '№ 4 · Журнал · строгий'], ['color.html?c=1', '№ 4.1 · Изумруд и золото'], ['color.html?c=2', '№ 4.2 · Синий и охра'], ['color.html?c=3', '№ 4.3 · Вишня и сливки'], ['color.html?c=4', '№ 4.4 · Шалфей и терракота'], ['color.html?c=5', '№ 4.5 · Небо и белый камень'], ['color.html?c=6', '№ 4.6 · Графит и старое золото'], ['color.html?c=7', '№ 4.7 · Сирень и золото'], ['color.html?c=8', '№ 4.8 · Лазурь и киноварь'], ['a.html', '№ 5 · Строгий премиум'], ['b.html', '№ 6 · Светлый современный'], ['c.html', '№ 7 · Торжественная классика'],
    ['d.html', '№ 8 · Кинематограф'], ['f.html', '№ 9 · Северный минимализм'], ['g.html', '№ 10 · Лазурь и золото'],
    ['l1.html', '№ 11 · Заставка · Свеча'], ['l2.html', '№ 12 · Заставка · Колокол'], ['l3.html', '№ 13 · Заставка · Золотая линия'], ['l4.html', '№ 14 · Заставка · Зимний вечер'],
  ];
  const here = location.pathname.split('/').pop() + location.search;
  let i = L.findIndex(([u]) => u === here); if (i < 0) i = L.findIndex(([u]) => u.split('?')[0] === here.split('?')[0]);
  const prev = L[(i - 1 + L.length) % L.length], next = L[(i + 1) % L.length];
  const bar = document.createElement('div');
  bar.innerHTML = `<a href="../index.html" title="Все варианты">☰ Все</a><a href="${prev[0]}" title="${prev[1]}">‹</a><b><span>${L[i][1]}</span></b><a href="${next[0]}" title="${next[1]}">›</a>`;
  bar.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:4px;padding:6px;border-radius:999px;background:rgba(18,18,18,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.15);font:600 14px/1 system-ui,-apple-system,Segoe UI,sans-serif;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);white-space:nowrap';
  bar.querySelectorAll('a').forEach(a => a.style.cssText = 'color:#fff;text-decoration:none;padding:10px 14px;border-radius:999px;background:rgba(255,255,255,.1)');
  bar.querySelector('b').style.cssText = 'padding:0 10px;font-weight:700';
  document.body.appendChild(bar);
  // на телефоне макеты шириной 1440 уменьшены — увеличиваем панель обратно
  const k = document.documentElement.clientWidth / Math.min(screen.width, innerWidth * 4);
  if (document.querySelector('meta[name=viewport]').content.includes('1440') && screen.width < 900) bar.style.zoom = Math.max(1, 1440 / screen.width * .9);
  addEventListener('keydown', e => { if (e.key === 'ArrowRight') location.href = next[0]; if (e.key === 'ArrowLeft') location.href = prev[0]; });
})();
