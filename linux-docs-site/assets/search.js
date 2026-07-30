
(function () {
  const input = document.getElementById('site-search');
  const panel = document.getElementById('search-results');
  const dataEl = document.getElementById('search-data');
  if (!input || !panel || !dataEl) return;

  let docs = [];
  try {
    docs = JSON.parse(dataEl.textContent || '[]');
  } catch {
    docs = [];
  }

  const basePrefix = location.pathname.includes('/docs/') ? '../' : '';

  function render(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      panel.hidden = true;
      panel.innerHTML = '';
      return;
    }
    const terms = q.split(/\s+/).filter(Boolean);
    const results = docs
      .map((doc) => {
        const hay = `${doc.title} ${doc.category} ${doc.summary} ${doc.text}`.toLowerCase();
        const score = terms.reduce((sum, term) => sum + (hay.includes(term) ? 1 : 0), 0);
        return { doc, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    if (results.length === 0) {
      panel.innerHTML = '<div class="empty-search">没有找到匹配内容</div>';
      panel.hidden = false;
      return;
    }

    panel.innerHTML = results.map(({ doc }) => {
      const href = `${basePrefix}docs/${doc.file}`;
      return `<a href="${href}"><strong>${escapeHtml(doc.title)}</strong><span>${escapeHtml(doc.category)} · ${escapeHtml(doc.summary)}</span></a>`;
    }).join('');
    panel.hidden = false;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  input.addEventListener('input', () => render(input.value));
  document.addEventListener('click', (event) => {
    if (!panel.contains(event.target) && event.target !== input) {
      panel.hidden = true;
    }
  });
})();
