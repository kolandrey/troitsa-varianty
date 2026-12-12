// Помощник прихода: отвечает на частые вопросы и принимает обращение к настоятелю.
(() => {
  /* Куда уходят обращения.
     endpoint — адрес веб-приложения Google Apps Script (telegram/obrashcheniya.gs),
     оно пересылает обращение батюшке в Telegram. Адрес можно задать и в
     <body data-feedback="…"> на странице.
     Если адреса нет или отправка не удалась, у посетителя откроется почта с готовым письмом. */
  const CONFIG = { endpoint: document.body.dataset.feedback || '', email: 't1810@bk.ru' };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const route = 'https://yandex.ru/maps/?rtext=~58.498249%2C40.706132&rtt=auto';

  const feastText = () => {
    const F = window.TroitsaFeasts;
    if (!F || !F.next) return 'Престольные праздники храма: Святая Троица, святитель Николай (вешний и зимний), великомученик Димитрий Солунский и Всех преподобных отцов. Даты на этот год смотрите в разделе <a href="index.html#prazdniki">«Праздники»</a>.';
    return `Ближайший престольный праздник: <b>${esc(F.next.n)}</b>, ${F.fmt(F.next.d)}.<br>Дальше: ${F.list.slice(1, 4).map(f => `${esc(f.short)} (${F.fmt(f.d)})`).join(', ')}.<br><a href="index.html#prazdniki">Все праздники и отсчёт дней →</a>`;
  };

  // темы: ключевые слова → ответ и подсказки
  const TOPICS = [
    { id: 'road', label: 'Как добраться', keys: ['добрат', 'доехат', 'дорог', 'адрес', 'маршрут', 'где наход', 'где храм', 'карт', 'проезд', 'автобус', 'ехать'],
      a: () => `Храм стоит в селе Троица Любимского района Ярославской области, в 18 км от Любима.<br>Адрес: 152476, село Троица.<br><a href="${route}" target="_blank" rel="noopener">Построить маршрут в Яндекс Картах →</a>` },
    { id: 'feast', label: 'Ближайший праздник', keys: ['праздник', 'престол', 'троиц', 'никол', 'димитри', 'дмитри'], a: feastText },
    { id: 'serv', label: 'Богослужения', keys: ['служб', 'богослуж', 'расписан', 'литург', 'всенощ', 'исповед', 'причаст', 'во сколько', 'когда служ'],
      a: () => 'Расписание богослужений лучше уточнить у настоятеля: оно зависит от праздников и времени года. Напишите вопрос, и батюшка ответит.', write: 'Богослужения' },
    { id: 'treb', label: 'Требы', keys: ['треб', 'крест', 'крещ', 'венча', 'отпев', 'молеб', 'панихид', 'записк', 'освят', 'соборов'],
      a: () => 'О крещении, венчании, отпевании, молебнах и других требах договаривайтесь с настоятелем, иеромонахом Михаилом (Савиным). Оставьте обращение: батюшка свяжется с вами.', write: 'Требы' },
    { id: 'hist', label: 'История храма', keys: ['истор', 'летопис', 'построен', 'построил', '1810', 'милков', 'закулж', 'малют', 'старин'],
      a: () => 'Каменный храм построили всем приходом в 1810 году. Кирпич обжигали рядом с селом, а большой колокол в 312 пудов отлили прямо на площади. Подробно об этом пишет протоиерей Адриан Милков в летописи.<br><a href="letopis.html">Читать летопись →</a>' },
    { id: 'bells', label: 'Колокола', keys: ['колокол', 'звон', 'звонниц', 'благовест'],
      a: () => 'На колокольне было семь колоколов, большой весил 312 пудов. На главной странице можно позвонить в каждый колокол или включить «Красный звон», «Благовест» и «Перебор».<br><a href="index.html#kolokola">К звоннице →</a>' },
    { id: 'contest', label: 'Фотоконкурс', keys: ['конкурс', 'фото', 'фестивал', 'встреч'],
      a: () => 'При храме проходит фото- и творческий конкурс «Троицкие встречи». Работу можно подать с телефона.<br><a href="https://kolandrey.github.io/photo-konkurs/" target="_blank" rel="noopener">Перейти к фотоконкурсу →</a>' },
    { id: 'news', label: 'Новости', keys: ['новост', 'вк', 'вконтакт', 'групп', 'событи'],
      a: () => 'Свежие новости прихода публикуются в группе ВКонтакте.<br><a href="https://vk.com/svyatayatroica" target="_blank" rel="noopener">vk.com/svyatayatroica →</a>' },
    { id: 'help', label: 'Помочь храму', keys: ['помоч', 'помощ', 'пожертв', 'жертв', 'волонт', 'восстанов', 'ремонт'],
      a: () => 'Спаси Господи за желание помочь! Напишите, чем хотели бы помочь, и настоятель подскажет, что сейчас нужнее всего.', write: 'Помощь храму' },
    { id: 'write', label: 'Написать батюшке', acc: true, keys: ['написат', 'вопрос', 'связ', 'обращ', 'батюшк', 'настоят', 'священ', 'отец', 'позвон', 'телефон'],
      a: () => 'Оставьте обращение, и настоятель вам ответит.', write: '' },
  ];
  const GREET = ['здравств', 'привет', 'добрый', 'доброе', 'христос воскрес'];
  const THANKS = ['спасиб', 'спаси господи', 'благодар'];

  /* ---------- разметка ---------- */
  const fab = document.createElement('button');
  fab.className = 'chat-fab'; fab.setAttribute('aria-label', 'Помощник прихода: задать вопрос');
  fab.innerHTML = '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>Задать вопрос</span>';
  const box = document.createElement('section');
  box.className = 'chat'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Помощник прихода');
  box.innerHTML = `<div class="chat-head"><img src="img/logo.webp" alt=""><div><b>Помощник прихода</b><small>Троицкий храм · ответим на вопросы</small></div><button type="button" aria-label="Закрыть">×</button></div>
    <div class="chat-log" aria-live="polite"></div><div class="chips"></div>
    <form class="chat-in"><input type="text" placeholder="Напишите вопрос…" aria-label="Ваш вопрос" maxlength="300"><button aria-label="Отправить"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg></button></form>`;
  document.body.append(fab, box);
  const log = box.querySelector('.chat-log'), chips = box.querySelector('.chips'), form = box.querySelector('.chat-in'), input = form.querySelector('input');

  const scroll = () => { log.scrollTop = log.scrollHeight; };
  const say = (html, who = 'bot') => { const m = document.createElement('div'); m.className = 'msg ' + who; m.innerHTML = html; log.appendChild(m); scroll(); return m; };
  const botSay = (html, then) => {
    const t = say('<span></span><span></span><span></span>'); t.classList.add('typing');
    setTimeout(() => { t.remove(); say(html); then && then(); }, 450 + Math.min(900, html.length * 4));
  };
  const setChips = list => {
    chips.innerHTML = '';
    list.forEach(tp => { const b = document.createElement('button'); b.type = 'button'; b.textContent = tp.label; if (tp.acc) b.className = 'acc'; b.onclick = () => ask(tp.label, tp); chips.appendChild(b); });
  };
  const main = () => setChips(TOPICS);

  const answer = tp => botSay(tp.a(), () => {
    if (tp.write !== undefined) showForm(tp.write);
    else setChips([TOPICS.find(t => t.id === 'write'), ...TOPICS.filter(t => t.id !== tp.id && t.id !== 'write').slice(0, 4)]);
  });
  const ask = (text, tp) => {
    say(esc(text), 'me'); chips.innerHTML = '';
    if (tp) return answer(tp);
    const q = text.toLowerCase().replace(/ё/g, 'е');
    const found = TOPICS.filter(t => t.id !== 'write').find(t => t.keys.some(k => q.includes(k))) || (TOPICS.at(-1).keys.some(k => q.includes(k)) ? TOPICS.at(-1) : null);
    if (found) return answer(found);
    if (GREET.some(k => q.includes(k))) return botSay('Здравствуйте! Чем можем помочь?', main);
    if (THANKS.some(k => q.includes(k))) return botSay('Храни вас Господь! Будем рады видеть вас в храме.', main);
    botSay('Точного ответа у меня нет, но этот вопрос можно передать настоятелю. Оставьте обращение, и батюшка ответит.', () => showForm('Вопрос', text));
  };
  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.value = ''; ask(v); });

  /* ---------- форма обращения ---------- */
  const showForm = (topic = '', text = '') => {
    chips.innerHTML = '';
    const f = document.createElement('form'); f.className = 'cform'; f.noValidate = true;
    f.innerHTML = `<label>Как к вам обращаться<input name="name" autocomplete="name" maxlength="80" required></label>
      <label>Как с вами связаться<input name="contact" autocomplete="email" maxlength="120" placeholder="почта или телефон" required></label>
      <label>Тема<select name="topic">${['Вопрос', 'Богослужения', 'Требы', 'Помощь храму', 'Благодарность', 'Другое'].map(t => `<option${t === (topic || 'Вопрос') ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Сообщение<textarea name="text" maxlength="2000" required>${esc(text)}</textarea></label>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="agree"><input type="checkbox" name="agree" required>Согласен(на) на обработку моих данных, чтобы получить ответ. Данные не передаются третьим лицам.</label>
      <div class="err" role="alert"></div>
      <button class="btn btn-acc">Отправить батюшке</button>`;
    log.appendChild(f); scroll();
    setTimeout(() => f.elements.name.focus(), 50);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f)); const err = f.querySelector('.err');
      if (d.website) return;                                   // ловушка для спам-ботов
      if (!d.name.trim() || !d.contact.trim() || !d.text.trim()) { err.textContent = 'Заполните, пожалуйста, все поля.'; return; }
      if (!f.agree.checked) { err.textContent = 'Отметьте согласие на обработку данных.'; return; }
      err.textContent = '';
      const msg = { name: d.name.trim(), contact: d.contact.trim(), topic: d.topic, text: d.text.trim(), page: location.href };
      const btn = f.querySelector('button'); btn.disabled = true; btn.textContent = 'Отправляем…';
      let ok = false;
      if (CONFIG.endpoint) {
        // без заголовка Content-Type: так Apps Script принимает запрос с чужого сайта без предварительной проверки (CORS)
        try {
          const r = await fetch(CONFIG.endpoint, { method: 'POST', body: JSON.stringify(msg) });
          const res = await r.json().catch(() => ({}));
          ok = r.ok && res.ok === true;
          if (res.error === 'limit') { f.remove(); return botSay('Сейчас приходит слишком много сообщений. Попробуйте, пожалуйста, через час или напишите на почту ' + CONFIG.email + '.', main); }
        } catch { ok = false; }
      }
      f.remove();
      if (ok) {
        botSay(`Спасибо, ${esc(msg.name)}! Обращение передано настоятелю. Ответ придёт: ${esc(msg.contact)}.`, main);
      } else {
        const body = `${msg.text}\n\n${msg.name}\nКак связаться: ${msg.contact}`;
        const href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Обращение с сайта: ' + msg.topic)}&body=${encodeURIComponent(body)}`;
        botSay(`Письмо готово. Нажмите кнопку ниже: откроется ваша почта, останется только отправить.<br><a href="${href}">Открыть письмо батюшке →</a><br><small>Или напишите сами на ${CONFIG.email}</small>`, main);
        setTimeout(() => { location.href = href; }, 900);
      }
    });
  };

  /* ---------- открыть / закрыть ---------- */
  let started = false;
  const open = (mode) => {
    document.body.classList.add('chat-open');
    if (!started) { started = true; botSay('Здравствуйте! Я помощник Троицкого храма. Подскажу, как добраться, когда праздник, расскажу об истории и колоколах. А ещё могу передать ваш вопрос батюшке.', mode === 'write' ? () => ask('Написать батюшке', TOPICS.at(-1)) : main); }
    else if (mode === 'write') ask('Написать батюшке', TOPICS.at(-1));
    if (matchMedia('(min-width: 761px)').matches) setTimeout(() => input.focus(), 300);
  };
  const close = () => { document.body.classList.remove('chat-open'); fab.focus(); };
  fab.onclick = () => open();
  box.querySelector('.chat-head button').onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('chat-open')) close(); });
  document.addEventListener('click', e => { const a = e.target.closest('[data-chat]'); if (a) { e.preventDefault(); open(a.dataset.chat); } });
})();
