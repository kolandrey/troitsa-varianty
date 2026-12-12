// Летопись: оглавление, прогресс чтения, размер шрифта, ночной режим.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const body = document.body, chapters = [...document.querySelectorAll('.chapter')];

  // оглавление
  const toc = $('#toc');
  toc.innerHTML = chapters.map(c => `<li><a href="#${c.id}"><small>${$('.ch-num', c).textContent}</small>${c.dataset.title}</a></li>`).join('');
  const links = [...toc.querySelectorAll('a')];
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    const on = toc.querySelector('.on'); if (on && matchMedia('(max-width:1020px)').matches) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }), { rootMargin: '-30% 0px -65% 0px' });
  chapters.forEach(c => so.observe(c));

  // прогресс и параллакс шапки
  const bar = $('#readProgress'), art = $('#article');
  addEventListener('scroll', () => {
    const r = art.getBoundingClientRect(), k = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    bar.style.setProperty('--p', k.toFixed(4));

  }, { passive: true });

  // время чтения
  const words = art.textContent.trim().split(/\s+/).length;
  const mins = Math.round(words / 160), m10 = mins % 10, m100 = mins % 100;
  $('#readTime').textContent = `≈ ${mins} ${m10 === 1 && m100 !== 11 ? 'минута' : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 'минуты' : 'минут'} чтения`;

  // таблица: анимация полос
  const vt = $('.villages');
  if (vt) {
    vt.insertAdjacentHTML('beforeend', '<div class="vt-legend"><span>мужчин</span><span>женщин</span></div>');
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { vt.classList.add('in'); o.disconnect(); } }, { threshold: .2 }).observe(vt);
  }

  // настройки чтения (запоминаются)
  const store = (k, v) => { try { v === undefined ? (v = localStorage.getItem(k)) : localStorage.setItem(k, v); } catch {} return v; };
  let rs = +store('rs') || 1;
  const applyRs = () => { body.style.setProperty('--rs', rs); store('rs', rs); };
  $('#fsPlus').onclick = () => { rs = Math.min(1.5, +(rs + .1).toFixed(1)); applyRs(); };
  $('#fsMinus').onclick = () => { rs = Math.max(.8, +(rs - .1).toFixed(1)); applyRs(); };
  applyRs();
  const th = $('#theme');
  const setNight = on => { body.classList.toggle('night', on); th.setAttribute('aria-pressed', on); th.innerHTML = on ? '<svg viewBox="0 0 24 24" width="18" height="18"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'; store('night', on ? '1' : ''); document.querySelector('meta[name=theme-color]').content = on ? '#151a14' : '#f4efe4'; };
  setNight(!!store('night'));
  th.onclick = () => setNight(!body.classList.contains('night'));
})();
