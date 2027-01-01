const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/B4GDPAJG8E';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Клопс Новости Калининград"],
    ["max_2/channel", "MAX · Калининград ✓"],
    ["max_3/channel", "MAX · Калининград"],
    ["max_4/channel", "MAX · Авито Услуги"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const rub = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽';

  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // ticket: жалоба -> что делаем -> цена
  safe(() => {
    const data = [
      ['Ноутбук тормозит и шумит', 'Чистка от пыли и замена термопасты', 'от 1 500 ₽'],
      ['Телевизор не находит приложения', 'Настройка Smart TV и приставки', 'от 1 000 ₽'],
      ['Интернет есть, Wi-Fi не ловит', 'Настройка роутера и Wi-Fi', 'от 1 500 ₽'],
      ['Компьютер завис на загрузке Windows', 'Установка Windows и программ', 'от 1 000 ₽']
    ];
    const c = $('#tComplaint'), f = $('#tFix'), p = $('#tPrice'), dots = $$('#tDots i'), stamp = $('#stamp'), no = $('#tNo');
    let i = 0;
    const show = () => {
      const d = data[i];
      c.textContent = d[0]; f.textContent = d[1]; p.textContent = d[2];
      dots.forEach((x, k) => x.classList.toggle('on', k === i));
      no.textContent = '№ ' + String(412 + i).padStart(4, '0');
      stamp.classList.add('pop'); setTimeout(() => stamp.classList.remove('pop'), 500);
    };
    if (reduce) return;
    setInterval(() => {
      if (document.hidden) return;
      const dd = [c, f];
      dd.forEach(e => e.classList.add('swap'));
      setTimeout(() => { i = (i + 1) % data.length; show(); dd.forEach(e => e.classList.remove('swap')); }, 350);
    }, 4200);
    // лёгкий наклон за курсором
    const t = $('#ticket');
    if (matchMedia('(pointer:fine)').matches) {
      addEventListener('pointermove', e => {
        const x = (e.clientX / innerWidth - .5), yy = (e.clientY / innerHeight - .5);
        t.style.transform = `rotate(${1.6 + x * 3}deg) translate(${x * 8}px,${yy * 8}px)`;
      }, { passive: true });
    }
  });

  // scene: день мастера
  safe(() => {
    const sec = $('#day'), route = $('#route'), van = $('#van');
    if (!sec || !route) return;
    const L = route.getTotalLength();
    route.style.strokeDasharray = L;
    const steps = [
      ['10:05', 'Заявка', 'Вы оставили заявку или написали. Мастер уточняет, что случилось, и называет ориентир по цене.'],
      ['10:25', 'Выезд', 'Мастер выезжает к вам по городу. Выезд бесплатный, если продолжаем работу, иначе 500–1 000 ₽: скажем заранее.'],
      ['12:00', 'На месте', 'Смотрим технику при вас и называем итоговую цену до начала работ. Не подошло — не начинаем.'],
      ['13:00', 'Готово', 'Техника работает. Оплата сразу после результата, прямо на месте.']
    ];
    const T = $('#clockT'), Lb = $('#clockL'), X = $('#dayTxt'), dots = $$('#dayDots li');
    let cur = -1;
    const setStep = k => {
      if (k === cur) return; cur = k;
      T.textContent = steps[k][0]; Lb.textContent = steps[k][1]; X.textContent = steps[k][2];
      dots.forEach((d, n) => d.classList.toggle('on', n === k));
    };
    let tick = false;
    const update = () => {
      tick = false;
      const r = sec.getBoundingClientRect();
      const total = sec.offsetHeight - innerHeight;
      const p = Math.max(0, Math.min(1, -r.top / total));
      const dist = p * L;
      route.style.strokeDashoffset = L - dist;
      const pt = route.getPointAtLength(dist);
      van.setAttribute('transform', `translate(${pt.x},${pt.y})`);
      setStep(Math.min(3, Math.floor(p * 4 - 0.0001 + (p >= 1 ? 0 : 0))));
      // минуты бегут внутри шага
      const mins = Math.round(5 + p * 175);
      if (cur < 3) T.textContent = String(10 + Math.floor((mins + 0) / 60)).padStart(2, '0') + ':' + String((mins) % 60 + 0).padStart(2, '0');
    };
    const on = () => { if (!tick) { tick = true; requestAnimationFrame(update); } };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    update();
  });

  // calc
  safe(() => {
    const chips = $$('#pick .chip'), list = $('#rList'), visit = $('#rVisit'), total = $('#rTotal'), go = $('#rGo'), note = $('#rNote');
    let shown = 0, raf;
    const tween = to => {
      cancelAnimationFrame(raf);
      const from = shown, t0 = performance.now();
      const step = t => {
        const p = Math.min(1, (t - t0) / (reduce ? 1 : 450));
        shown = from + (to - from) * (1 - Math.pow(1 - p, 3));
        total.textContent = rub(shown);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const render = () => {
      const on = chips.filter(c => c.getAttribute('aria-pressed') === 'true');
      list.textContent = '';
      if (!on.length) {
        const li = document.createElement('li'); li.className = 'empty'; li.textContent = 'Пока ничего не выбрано'; list.append(li);
        visit.textContent = '—';
      } else {
        on.forEach(c => {
          const li = document.createElement('li');
          const a = document.createElement('span'), b = document.createElement('b');
          a.textContent = c.dataset.n; b.textContent = (c.dataset.extra ? 'от ' : 'от ') + rub(+c.dataset.p).replace(' ₽', ' ₽') + (c.dataset.extra ? ' + детали' : '');
          li.append(a, b); list.append(li);
        });
        visit.textContent = 'бесплатно';
      }
      const sum = on.reduce((s, c) => s + +c.dataset.p, 0);
      tween(sum);
      note.textContent = on.some(c => c.dataset.extra)
        ? 'Комплектующие (SSD, память) оплачиваются отдельно, цену назовём до покупки. Выезд бесплатный, если продолжаем работу.'
        : 'Выезд бесплатный, если мы продолжаем работу. Если после осмотра работу не начинаем — выезд 500–1 000 ₽ по ситуации.';
      go.dataset.sel = on.map(c => c.dataset.n).join('; ');
    };
    chips.forEach(c => { c.setAttribute('aria-pressed', 'false'); c.addEventListener('click', () => { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); render(); }); });
    go.addEventListener('click', () => {
      const t = go.dataset.sel, f = $('#leadForm textarea');
      if (t && f && !f.value) f.value = 'Нужно: ' + t;
    });
    render();
  });

  // devices tabs
  safe(() => {
    const D = [
      { t: 'Тормозит, шумит, не включается', p: 'от 1 000 ₽', n: 'Диагностика и мелкий ремонт — от 1 000 ₽. Чистка с заменой термопасты — от 1 500 ₽. Апгрейд — от 2 000 ₽ плюс комплектующие.', l: ['Диагностика на месте и мелкий ремонт', 'Чистка ноутбука и замена термопасты', 'Установка Windows и базовых программ', 'Апгрейд: SSD и оперативная память', 'Комплексная настройка компьютера или ноутбука'] },
      { t: 'Нет приложений, не работает приставка', p: 'от 1 000 ₽', n: 'Настройка телевизора, приставки и Smart TV — от 1 000 ₽.', l: ['Настройка Smart TV и подключение к интернету', 'Настройка приставок и приложений', 'Подключение и настройка каналов', 'Объясним, как пользоваться, чтобы не звонить снова'] },
      { t: 'Wi-Fi не ловит, интернет пропадает', p: 'от 1 500 ₽', n: 'Настройка роутера и Wi-Fi: от 1 500 ₽.', l: ['Настройка и замена роутера', 'Wi-Fi по всей квартире или офису', 'Подключение техники к сети'] },
      { t: 'Принтер не печатает, телефон глючит', p: 'от 700 ₽', n: 'Принтеры и смартфоны — от 700 ₽. Точную цену назовём после осмотра, до начала работ.', l: ['Диагностика принтера и подключение к компьютеру', 'Настройка печати по Wi-Fi', 'Диагностика смартфона и мелкий ремонт', 'Настройка телефона и переезд данных'] }
    ];
    const items = $$('.tabs [data-pill-item]'), title = $('#pTitle'), ul = $('#pList'), price = $('#pPrice'), note = $('#pNote');
    const paint = k => {
      const d = D[k];
      title.textContent = d.t; price.textContent = d.p; note.textContent = d.n; ul.textContent = '';
      d.l.forEach((s, i) => { const li = document.createElement('li'); li.textContent = s; li.style.animationDelay = (i * 60) + 'ms'; ul.append(li); });
    };
    items.forEach((b, k) => b.addEventListener('click', () => { items.forEach(x => { x.classList.remove('is-active'); x.setAttribute('aria-selected', 'false'); }); b.classList.add('is-active'); b.setAttribute('aria-selected', 'true'); paint(k); }));
    items[0].setAttribute('aria-selected', 'true');
    paint(0);
  });

  // phone mask
  // Preserve the full value during typing and paste. Format a complete local number on blur.
  function leadPhoneValue(raw) {
    const s = String(raw || '').trim();
    if (!/^\+?[\d\s().–—-]+$/.test(s)) return '';
    const digits = s.replace(/\D/g, '');
    if (s.startsWith('+')) {
      if (digits.startsWith('7')) return digits.length === 11 ? s : '';
      return /^[1-9]\d{7,14}$/.test(digits) ? s : '';
    }
    if (/^[78]\d{10}$/.test(digits)) return '+7' + digits.slice(1);
    if (/^[349]\d{9}$/.test(digits)) return '+7' + digits;
    return '';
  }
  function finishLeadPhone(field) {
    const phone = leadPhoneValue(field.value);
    if (!phone) return;
    if (!phone.startsWith('+7')) return;
    const d = phone.replace(/\D/g, '');
    field.value = '+7 (' + d.slice(1, 4) + ') ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9);
  }
  document.querySelectorAll('#leadForm input[name="phone"]').forEach(field => {
    field.addEventListener('blur', () => finishLeadPhone(field));
  });

  // form -> Worker -> Telegram
  const form = $('#leadForm');
  let leadPending = false;
  const leadFeedback = document.getElementById('leadFormStatus');
  function showLeadStatus(message, field, fallback) {
    if (!leadFeedback) return;
    leadFeedback.hidden = !message;
    leadFeedback.textContent = message;
    if (fallback) {
      const link = document.createElement('a');
      link.href = fallback.href;
      link.textContent = fallback.label;
      link.style.cssText = 'display:inline-block;padding:8px 0;color:inherit;text-decoration:underline;text-underline-offset:3px';
      if (link.protocol === 'https:') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      leadFeedback.append(document.createElement('br'), link);
    }
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
  }
  form?.addEventListener('input', e => {
    e.target.removeAttribute('aria-invalid');
    if (!leadPending) showLeadStatus('');
  });
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const phoneInput = e.currentTarget.elements.namedItem('phone');
    const dial = leadPhoneValue(phoneInput.value);
    if (dial && !phoneInput.value.trim().startsWith('+')) phoneInput.value = dial;
    if (leadPending) return;
    const btn = form.querySelector('button[type="submit"]');
    const label = btn;
    const orig = label.textContent;
    const payload = Object.fromEntries(new FormData(form));
    if (payload._gotcha) return;
    const fields = form.elements;
    const contact = (payload.phone || '').trim();
    const validPhone = !!dial;
    payload.name = (payload.name || '').trim();
    if (!payload.name) return showLeadStatus('Укажите, как к вам обращаться.', fields.namedItem('name'));
    if (!validPhone) return showLeadStatus('Укажите номер телефона полностью.', fields.namedItem('phone'));
    payload.phone = contact;
    if (!fields.namedItem('consent').checked) {
      return showLeadStatus('Для отправки заявки отметьте согласие на обработку персональных данных.', fields.namedItem('consent'));
    }
    delete payload.consent;
    leadPending = true;
    btn.disabled = true;
    label.textContent = 'Отправляем…';
    showLeadStatus('');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {

      const response = await fetch(LEAD_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify(withChecklistSource(payload)),
      });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const receipt = await response.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
    } catch (error) {
      const message = error.name === 'AbortError'
        ? 'Сервер не подтвердил получение заявки. Введённые данные остались в форме.'
        : 'Не удалось подтвердить отправку. Данные остались в форме. Попробуйте ещё раз.';
      showLeadStatus(message, null, { href: 'tel:+79268992959', label: 'Позвонить +7 926 899-29-59' });
      return;
    } finally {
      clearTimeout(timeout);
      leadPending = false;
      label.textContent = orig;
      btn.disabled = false;
    }
    form.reset();

    showLeadStatus('Заявка отправлена. Мастер перезвонит.');
  });

  // cookie-плашка
  safe(() => {
    let ok = false; try { ok = localStorage.getItem('cookieOk') === '1'; } catch (e) {}
    if (ok) return;
    const b = document.createElement('div'); b.className = 'cookie'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Уведомление о cookie');
    const p = document.createElement('p'); p.append('Сайт использует cookie и данные браузера для работы. Подробнее в ');
    const a = document.createElement('a'); a.href = 'privacy.html'; a.textContent = 'политике конфиденциальности'; p.append(a, '.');
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn btn--sm'; btn.textContent = 'Понятно';
    btn.addEventListener('click', () => { try { localStorage.setItem('cookieOk', '1'); } catch (e) {} b.remove(); });
    b.append(p, btn); document.body.append(b);
  });
})();
