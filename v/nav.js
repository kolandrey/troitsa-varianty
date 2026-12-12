// Плавающая панель: номер варианта, «все варианты», предыдущий/следующий.
(() => {
  const L = window.VARIANTS = [
    ['soft.html?t=1', 'Журнал · терракота'], ['soft.html?t=2', 'Журнал · пастель'], ['soft.html?t=3', 'Журнал · охра и мёд'],
    ['e.html', 'Журнал · строгий'], ['a.html', 'Строгий премиум'], ['b.html', 'Светлый современный'], ['c.html', 'Торжественная классика'],
    ['d.html', 'Кинематограф'], ['f.html', 'Северный минимализм'], ['g.html', 'Лазурь и золото'],
    ['l1.html', 'Живая заставка · Свеча'], ['l2.html', 'Живая заставка · Колокол'], ['l3.html', 'Живая заставка · Золотая линия'], ['l4.html', 'Живая заставка · Зимний вечер'],
  ];
  const here = location.pathname.split('/').pop() + location.search;
  let i = L.findIndex(([u]) => u === here); if (i < 0) i = L.findIndex(([u]) => u.split('?')[0] === here.split('?')[0]);
  const prev = L[(i - 1 + L.length) % L.length], next = L[(i + 1) % L.length];
  const bar = document.createElement('div');
  bar.innerHTML = `<a href="../index.html" title="Все варианты">☰ Все</a><a href="${prev[0]}" title="${prev[1]}">‹</a><b>№ ${i + 1} <span>${L[i][1]}</span></b><a href="${next[0]}" title="${next[1]}">›</a>`;
  bar.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:4px;padding:6px;border-radius:999px;background:rgba(18,18,18,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.15);font:600 14px/1 system-ui,-apple-system,Segoe UI,sans-serif;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35);white-space:nowrap';
  bar.querySelectorAll('a').forEach(a => a.style.cssText = 'color:#fff;text-decoration:none;padding:10px 14px;border-radius:999px;background:rgba(255,255,255,.1)');
  bar.querySelector('b').style.cssText = 'padding:0 10px;font-weight:700';
  bar.querySelector('span').style.cssText = 'font-weight:500;opacity:.75;margin-left:6px';
  document.body.appendChild(bar);
  // на телефоне макеты шириной 1440 уменьшены — увеличиваем панель обратно
  const k = document.documentElement.clientWidth / Math.min(screen.width, innerWidth * 4);
  if (document.querySelector('meta[name=viewport]').content.includes('1440') && screen.width < 900) bar.style.zoom = Math.max(1, 1440 / screen.width * .9);
  addEventListener('keydown', e => { if (e.key === 'ArrowRight') location.href = next[0]; if (e.key === 'ArrowLeft') location.href = prev[0]; });
})();
