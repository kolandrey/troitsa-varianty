// Общее для всех страниц: шапка, меню, появление блоков, «наверх», версия для слабовидящих.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const top = $('#top'), body = document.body;
  const darkHeader = body.dataset.header === 'dark';
  if (darkHeader) top.classList.add('dark');

  // шапка: становится плотной при прокрутке, прячется при прокрутке вниз
  let lastY = scrollY;
  const toTop = $('#toTop');
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    top.classList.toggle('solid', y > 40);
    top.classList.toggle('hide', y > 500 && y > lastY && !body.classList.contains('menu-open'));
    lastY = y;
    if (toTop) { toTop.classList.toggle('show', y > 800); toTop.style.setProperty('--p', h > 0 ? (y / h).toFixed(3) : 0); }
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop?.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  // мобильное меню
  const burger = $('#burger');
  const setMenu = open => { body.classList.toggle('menu-open', open); burger?.setAttribute('aria-expanded', open); };
  burger?.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  document.querySelectorAll('.drawer a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // появление при прокрутке
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
    { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // версия для слабовидящих (запоминается)
  const a11y = $('#a11y');
  const setA11y = on => { body.classList.toggle('a11y', on); a11y?.setAttribute('aria-pressed', on); try { localStorage.setItem('a11y', on ? '1' : ''); } catch {} };
  try { if (localStorage.getItem('a11y')) setA11y(true); } catch {}
  a11y?.addEventListener('click', () => setA11y(!body.classList.contains('a11y')));

  // активный пункт меню по секции
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  if (links.length) {
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const so = new IntersectionObserver(es => es.forEach(e => {
      const a = map.get(e.target.id); if (!a) return;
      if (e.isIntersecting) { links.forEach(l => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); s && so.observe(s); });
  }

  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
