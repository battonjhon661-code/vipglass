import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const extras = [
  [
    ['Можно ли вызвать замерщика по моему адресу?',
      'Мастерская работает в Москве. Назовите населённый пункт и улицу, чтобы мы могли уточнить возможность и условия выезда.'],
    ['Как отправить чертежи и фотографии?',
      'В разделе <a href="/project">«Мой проект»</a> добавьте файлы и скачайте архив. Затем прикрепите его к сообщению в Telegram. Сайт сам заявку не отправляет.'],
  ],
  [
    ['Сколько времени займёт изготовление?',
      'Срок зависит от обработки стекла и выбранной фурнитуры. Если монтаж нужен к определённому дню, укажите дату вместе с размерами и эскизом. Мы сверим срок изготовления с графиком вашего ремонта.'],
    ['Как узнать условия гарантии?',
      'До заказа уточните у мастерской срок и условия гарантии отдельно для изделия, фурнитуры и монтажа. Сообщите, кто будет устанавливать конструкцию.'],
  ],
];

function addFaq(html) {
  let column = 0;
  return html.replace(/<div class="vg-faq__column">[\s\S]*?<\/details>(?=\s*<\/div>)/g, body => {
    const entries = extras[column++] ?? [];
    return body + entries.filter(([q]) => !html.includes(q)).map(([q, a]) => `
    <details class="vg-faq__item">
      <summary><span>${q}</span><span class="vg-faq__sign" aria-hidden="true"></span></summary>
      <div class="vg-faq__answer"><p>${a}</p></div>
    </details>`).join('');
  });
}

const projectNote = 'Сайт сам заявку не отправляет. Скачайте задание или архив с файлами и прикрепите его к сообщению в Telegram. После обновления страницы файлы нужно добавить заново.';

export async function improveContent(output) {
  async function update(file, transform) {
    const path = join(output, file);
    const before = await readFile(path, 'utf8');
    const after = transform(before);
    if (after !== before) await writeFile(path, after);
    return after;
  }
  const home = await update('index.html', addFaq);
  const phone = home.match(/href="(tel:\+\d+)">([+()\d -]+)<\/a>/);

  // Keep the static export and the corresponding in-browser views in sync.
  // Only replace the placeholder map, leaving any future real location intact.
  for (const file of ['location/index.html', 'location-ui.mjs']) {
    await update(file, body => {
      const placeholder = file.endsWith('.mjs')
        ? /routeURL:\s*['"]https:\/\/2gis\.ru\/moscow["']/.test(body)
        : body.includes('href="https://2gis.ru/moscow"');
      if (!phone || !placeholder) return body;
      return body
        .replaceAll('Нажмите «Повторить появление», затем поверните объёмную миниатюру.',
          `Мастерская работает в Москве. Позвоните по номеру ${phone[2]}, чтобы обсудить проект или уточнить возможность замера по вашему адресу.`)
        .replace('>НАШ АДРЕС<', '>ГОРОД РАБОТЫ<')
        .replace(/<a class="btn primary" href="(?:https:\/\/2gis\.ru\/moscow|\$\{vipGlassLocation\.routeURL\})"[^>]*>Открыть карту<\/a>/,
          `<a class="btn primary" href="${phone[1]}">Позвонить в мастерскую</a>`);
    });
  }
  for (const file of ['project/index.html', 'atelier.mjs']) {
    await update(file, body => body.replace(
      'После обновления страницы вложения нужно приложить снова. Скачайте архив и отправьте его в мастерскую через Telegram.',
      projectNote));
  }
}
