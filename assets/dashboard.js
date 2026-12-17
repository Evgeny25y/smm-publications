(() => {
  'use strict';
  const cards = [...document.querySelectorAll('.card')];
  const buttons = [...document.querySelectorAll('[data-view]')];
  const platform = document.querySelector('#platform-filter');
  const approval = document.querySelector('#approval-filter');
  const search = document.querySelector('#search');
  const sections = [...document.querySelectorAll('[data-section]')];
  const result = document.querySelector('#filter-result');
  let view = 'queue';
  function filter() {
    const query = search.value.trim().toLocaleLowerCase('ru');
    let total = 0;
    cards.forEach(card => {
      const visible = (view === 'all' || card.dataset.group === view)
        && (!platform.value || card.dataset.platform === platform.value)
        && (!approval.value || card.dataset.approval === approval.value)
        && (!query || card.textContent.toLocaleLowerCase('ru').includes(query));
      card.hidden = !visible;
      if (visible) total++;
    });
    sections.forEach(section => {
      const visibleCount = [...section.querySelectorAll('.card')].filter(card => !card.hidden).length;
      section.hidden = view !== 'all' && section.dataset.section !== view;
      section.querySelector('.empty').hidden = visibleCount > 0;
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
    result.textContent = `Показано материалов: ${total}`;
  }
  buttons.forEach(button => button.addEventListener('click', () => { view = button.dataset.view; filter(); }));
  platform.addEventListener('change', filter);
  approval.addEventListener('change', filter);
  search.addEventListener('input', filter);
  document.querySelectorAll('.copy').forEach(button => button.addEventListener('click', async () => {
    const text = button.closest('.card').querySelector('.post-text').textContent;
    try { await navigator.clipboard.writeText(text); result.textContent = 'Полный текст скопирован'; }
    catch { result.textContent = 'Не удалось скопировать. Откройте полный текст и выделите его вручную.'; }
  }));
  document.querySelectorAll('.visual img').forEach(image => image.addEventListener('error', () => {
    image.hidden = true;
    image.closest('figure').querySelector('figcaption').textContent = 'Превью недоступно. Файл можно открыть по ссылке выше.';
  }));
  document.querySelectorAll('[data-open-revision]').forEach(link => link.addEventListener('click', () => {
    view = 'revisions'; platform.value = ''; approval.value = ''; search.value = ''; filter();
  }));
  if (location.hash && document.getElementById(location.hash.slice(1))?.dataset.group === 'revisions') view = 'revisions';
  filter();
})();
