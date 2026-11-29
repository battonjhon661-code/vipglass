const dialog = document.querySelector('#hero-contact');

if (dialog) {
  const close = dialog.querySelector('[data-contact-close]');
  const qrSwitches = [...dialog.querySelectorAll('.hc-qr-switch')];
  const title = dialog.querySelector('#hc-title');
  const instructions = dialog.querySelector('.hc-instructions');
  const contextBlock = dialog.querySelector('[data-contact-context]');
  const summary = dialog.querySelector('[data-contact-summary]');
  const draftField = dialog.querySelector('[data-contact-draft]');
  const copyButton = dialog.querySelector('[data-contact-copy]');
  const copyStatus = dialog.querySelector('[data-contact-copy-status]');
  const defaults = {
    title: title?.textContent || 'Обсудить проект',
    instructions: instructions?.textContent || 'Откройте чат или наведите камеру на QR-код.'
  };
  const channels = ['telegram', 'whatsapp'].flatMap(channel => {
    const link = dialog.querySelector(`.hc-channel[data-channel="${channel}"] .hc-chat[href]`);
    return link ? [{link, href: link.getAttribute('href')}] : [];
  });
  let startedOnBackdrop = false;
  let opener;
  let draft = '';
  let revision = 0;

  function sectionURL(section, mode) {
    const url = new URL('/', location.href);
    if (mode) url.searchParams.set('room', mode);
    url.hash = section;
    return url.href;
  }

  function fittingContext() {
    const room = document.querySelector('#room[data-fitting]');
    const tab = room?.querySelector('[role="tab"][aria-selected="true"]');
    const modes = {mirror: 'Зеркало', partition: 'Перегородка', shower: 'Душевая'};
    const mode = Object.hasOwn(modes, tab?.dataset.mode) ? tab.dataset.mode : '';
    const controlled = tab?.getAttribute('aria-controls');
    const candidate = controlled ? document.getElementById(controlled) : null;
    // Mounted, inactive panels stay in the DOM; only the current one is relevant.
    const panel = candidate && room?.contains(candidate) && !candidate.hidden ? candidate : null;
    let product = mode ? modes[mode] : '';
    const choices = [];

    if (mode === 'mirror' && panel) {
      const mirror = panel.querySelector('[data-fitting-mirror]');
      if (mirror) {
        const forms = {round: 'Круглое зеркало', oval: 'Овальное зеркало', rectangle: 'Прямоугольное зеркало', blob: 'Зеркало «Клякса»'};
        if (Object.hasOwn(forms, mirror.dataset.model)) product = forms[mirror.dataset.model];
        if (mirror.dataset.frame === 'none') choices.push('Без рамы');
        else if (mirror.dataset.frame === 'aluminium') choices.push('В алюминиевой раме');
        if (mirror.dataset.lit === 'true' || mirror.dataset.lit === 'false') {
          choices.push('Подсветка в примерочной: ' + (mirror.dataset.lit === 'true' ? 'включена' : 'выключена'));
        }
      }
    } else if (mode === 'partition' && panel) {
      const selected = panel.querySelector('[data-choice][aria-pressed="true"]');
      const finishes = {reed: 'рифлёное', clear: 'прозрачное', satin: 'сатин'};
      const finish = Object.hasOwn(finishes, selected?.dataset.choice) ? finishes[selected.dataset.choice] : '';
      if (finish) choices.push('Стекло: ' + finish);
    } else if (mode === 'shower' && panel) {
      const shower = panel.querySelector('[data-fitting-shower]');
      if (shower) {
        const models = {
          corner: 'Угловая душевая с раздвижными створками',
          niche: 'Душевая в нише с распашной дверью',
          walkin: 'Walk-in с неподвижным экраном'
        };
        if (Object.hasOwn(models, shower.dataset.model)) product = models[shower.dataset.model];
        if (shower.dataset.satin === 'true' || shower.dataset.satin === 'false') {
          choices.push('Стекло: ' + (shower.dataset.satin === 'true' ? 'матовое' : 'прозрачное'));
        }
      }
    }

    const selection = [product, ...choices].filter(Boolean);
    return {
      title: 'Обсудить мой вариант',
      summary: selection.length ? selection.join(' · ') : 'Обсудим вариант из примерочной и подберём исполнение под ваши размеры.',
      draft: [
        'Здравствуйте! Хочу обсудить такой вариант из примерочной VIP Glass.',
        ...(product ? ['Изделие: ' + product + '.'] : []),
        ...choices.map(choice => choice + '.'),
        'Помогите уточнить размеры и исполнение.',
        '',
        sectionURL('room', mode)
      ].join('\n')
    };
  }

  function contactContext(source) {
    if (source === 'fitting') return fittingContext();
    if (source === 'portfolio') return {
      title: 'Обсудить похожий проект',
      summary: 'Пришлите понравившийся пример или опишите, какое решение хотите для своего пространства.',
      draft: 'Здравствуйте! Хочу обсудить похожий проект из портфолио VIP Glass. Помогите подобрать решение для моего пространства.\n\n' + sectionURL('ideas')
    };
    if (source === 'faq') return {
      title: 'Задать вопрос',
      summary: 'Поможем уточнить детали изделия, изготовления и заказа.',
      draft: 'Здравствуйте! У меня вопрос об изделии или заказе в VIP Glass.\n\n' + sectionURL('faq')
    };
    return null;
  }

  function prepareContact(source) {
    revision += 1;
    const context = contactContext(source);
    draft = context?.draft || '';
    if (title) title.textContent = context?.title || defaults.title;
    if (instructions) {
      instructions.textContent = context
        ? 'В Telegram и WhatsApp будет подготовлен ваш запрос. QR-код открывает чат без текста' +
          (copyButton || draftField ? ' — запрос можно скопировать ниже.' : '.')
        : defaults.instructions;
    }
    if (contextBlock) contextBlock.hidden = !context;
    if (summary) {
      summary.textContent = context?.summary || '';
      summary.hidden = !context;
    }
    if (draftField) {
      draftField.value = draft;
      draftField.hidden = !context;
    }
    if (copyButton) {
      copyButton.hidden = !context;
      copyButton.disabled = !draft;
    }
    if (copyStatus) {
      copyStatus.textContent = '';
      copyStatus.hidden = !context;
    }
    for (const {link, href} of channels) {
      link.setAttribute('href', href);
      if (!draft) continue;
      try {
        const url = new URL(href, location.href);
        url.searchParams.set('text', draft);
        link.setAttribute('href', url.href);
      } catch {
        // An invalid optional channel must not block opening the contact dialog.
      }
    }
    for (const button of qrSwitches) button.setAttribute('aria-expanded', 'false');
    startedOnBackdrop = false;
  }

  // Delegation also supports contextual buttons added after this module loads.
  document.addEventListener('click', event => {
    const trigger = event.target.closest?.('[data-project-contact]');
    if (!trigger || event.defaultPrevented) return;
    event.preventDefault();
    opener = trigger;
    prepareContact(trigger.dataset.contactSource);
    if (!dialog.open) dialog.showModal();
  });

  copyButton?.addEventListener('click', async () => {
    if (!draft) return;
    const requested = revision;
    const text = draft;
    copyButton.disabled = true;
    if (copyStatus) copyStatus.textContent = '';
    let copied = false;
    try {
      if (globalThis.navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      // The visible read-only draft provides a fallback when clipboard access fails.
    }
    if (requested !== revision || !dialog.open) return;
    if (!copied && draftField) {
      draftField.focus({preventScroll: true});
      draftField.select();
      try { copied = typeof document.execCommand === 'function' && document.execCommand('copy'); }
      catch { copied = false; }
    }
    if (copyStatus) copyStatus.textContent = copied
      ? 'Запрос скопирован. Вставьте его в чат.'
      : draftField
        ? 'Не удалось скопировать автоматически. Текст выделен — скопируйте его вручную.'
        : 'Не удалось скопировать. Откройте чат кнопкой Telegram или WhatsApp — текст запроса уже подготовлен.';
    copyButton.disabled = false;
    if (copied) copyButton.focus({preventScroll: true});
  });

  close?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    revision += 1;
    for (const button of qrSwitches) button.setAttribute('aria-expanded', 'false');
    dialog.scrollTop = 0;
    if (opener?.isConnected) opener.focus({preventScroll: true});
  });

  function backdropHit(event) {
    if (event.target !== dialog) return false;
    const bounds = dialog.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
  }

  dialog.addEventListener('pointerdown', event => {
    startedOnBackdrop = backdropHit(event);
  });
  dialog.addEventListener('click', event => {
    if (startedOnBackdrop && backdropHit(event)) dialog.close();
    startedOnBackdrop = false;
  });

  for (const button of qrSwitches) {
    button.addEventListener('click', () => {
      const opening = button.getAttribute('aria-expanded') !== 'true';
      for (const other of qrSwitches) {
        other.setAttribute('aria-expanded', String(opening && other === button));
      }
    });
  }
}
