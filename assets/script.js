/* ==========================================================================
   Bibliothèque de Guides — logique de rendu dynamique
   Deux points d'entrée : initLibraryPage() (index.html) et initGuidePage() (guide.html)
   ========================================================================== */

/**
 * Échappe le HTML pour tout texte qui n'est pas censé contenir de balises
 * (titres, descriptions courtes...). Les champs qui autorisent explicitement
 * <code>/<b> (explanation, note, howToRead) passent par renderRichText().
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

/**
 * Rendu "markdown-like" volontairement très restreint : seules les balises
 * <code> et <b> sont autorisées dans les champs texte du JSON (explanation,
 * note, howToRead, description). Tout le reste est échappé.
 * Si une nouvelle fonctionnalité d'import externe est ajoutée plus tard,
 * ne pas réutiliser cette fonction telle quelle sur du contenu non maîtrisé :
 * elle fait confiance aux fichiers JSON locaux du site, pas à une saisie utilisateur.
 */
function renderRichText(str) {
  if (!str) return '';
  const escaped = escapeHtml(str);
  return escaped
    .replace(/&lt;code&gt;/g, '<code>')
    .replace(/&lt;\/code&gt;/g, '</code>')
    .replace(/&lt;b&gt;/g, '<b>')
    .replace(/&lt;\/b&gt;/g, '</b>')
    .replace(/&lt;i&gt;/g, '<i>')
    .replace(/&lt;\/i&gt;/g, '</i>')
    .replace(/&lt;br&gt;/g, '<br>');
}

/** Un "explanation" peut contenir plusieurs paragraphes séparés par une ligne vide. */
function renderExplanation(str) {
  if (!str) return '';
  const paragraphs = str.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  if (paragraphs.length <= 1) {
    return `<p>${renderRichText(str)}</p>`;
  }
  return paragraphs.map((p) => `<p>${renderRichText(p)}</p>`).join('');
}

function showError(container, message) {
  container.innerHTML = `<div class="error-state">⚠️ ${escapeHtml(message)}</div>`;
}

/* ==========================================================================
   Page d'accueil — index.html
   ========================================================================== */

async function initLibraryPage() {
  const grid = document.getElementById('library-grid');
  const searchInput = document.getElementById('search-input');

  let guides = [];

  try {
    const res = await fetch('data/library.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    guides = await res.json();
  } catch (err) {
    showError(grid, `Impossible de charger la bibliothèque (data/library.json). ${err.message}`);
    return;
  }

  function renderCards(list) {
    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state">Aucun guide ne correspond à ta recherche.</div>';
      return;
    }
    grid.innerHTML = list.map((guide) => `
      <article class="guide-card" tabindex="0" role="link" data-id="${escapeHtml(guide.id)}" aria-label="Ouvrir le guide ${escapeHtml(guide.title)}">
        <div class="card-badge-row">
          <span class="accent-dot ${escapeHtml(guide.accentTheme || 'teal')}" aria-hidden="true"></span>
          <span class="chapter-count">${guide.chapterCount ?? '?'} chapitres</span>
        </div>
        <h2>${escapeHtml(guide.title)}</h2>
        <div class="authors">${escapeHtml(guide.authors || '')}</div>
        <p class="description">${escapeHtml(guide.description || '')}</p>
        <div class="card-footer">Ouvrir le guide →</div>
      </article>
    `).join('');

    grid.querySelectorAll('.guide-card').forEach((card) => {
      const go = () => { window.location.href = `guide.html?id=${encodeURIComponent(card.dataset.id)}`; };
      card.addEventListener('click', go);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
      });
    });
  }

  renderCards(guides);

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      const filtered = guides.filter((g) =>
        (g.title || '').toLowerCase().includes(q) ||
        (g.authors || '').toLowerCase().includes(q) ||
        (g.description || '').toLowerCase().includes(q)
      );
      renderCards(filtered);
    });
  }
}

/* ==========================================================================
   Page guide — guide.html
   ========================================================================== */

function codeBlockHtml(code) {
  if (!code) return '';
  const content = escapeHtml(code.content || '');
  return `
    <div class="codeblock">
      <span class="tag">${escapeHtml(code.tag || '')}</span>
      <button class="copy-btn" type="button" aria-label="Copier le code" data-code="${escapeHtml(code.content || '')}">⧉</button>
      <pre>${content}</pre>
    </div>
  `;
}

function conceptHtml(concept) {
  const keyFlag = concept.keyFlag;
  const keyFlagHtml = keyFlag
    ? `<span class="keyflag">🔑 ${escapeHtml(typeof keyFlag === 'string' ? keyFlag : 'clé')}</span>`
    : '';

  return `
    <div class="concept">
      <div class="concept-head">
        <span class="concept-idx">${escapeHtml(concept.index || '')}</span>
        ${keyFlagHtml}
        <span class="concept-title">${escapeHtml(concept.title || '')}</span>
      </div>
      <div class="concept-def">${renderExplanation(concept.explanation)}</div>
      ${codeBlockHtml(concept.code)}
      ${concept.note ? `<div class="note">${renderRichText(concept.note)}</div>` : ''}
    </div>
  `;
}

function chapterHtml(chapter) {
  const partLabel = chapter.partLabel
    ? `<div class="part-label">${escapeHtml(chapter.partLabel)}</div>`
    : '';

  const intro = chapter.intro
    ? `<div class="chapter-intro">${renderRichText(chapter.intro)}</div>`
    : '';

  const concepts = (chapter.concepts || []).map(conceptHtml).join('');

  return `
    ${partLabel}
    <details class="chapter" data-accent="${escapeHtml(chapter.accent || 'teal')}" ${chapter.open ? 'open' : ''}>
      <summary>
        <div class="num">${escapeHtml(chapter.number || '')}</div>
        <div class="chapter-title">
          <h2>${escapeHtml(chapter.title || '')}</h2>
          <div class="sub">${escapeHtml(chapter.subtitle || '')}</div>
        </div>
        <div class="chevron">›</div>
      </summary>
      <div class="chapter-body">
        ${intro}
        ${concepts}
      </div>
    </details>
  `;
}

async function initGuidePage() {
  const main = document.getElementById('guide-main');
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) {
    showError(main, "Aucun guide demandé (paramètre ?id= manquant dans l'URL).");
    return;
  }

  let guide;
  try {
    const res = await fetch(`data/guides/${encodeURIComponent(id)}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    guide = await res.json();
  } catch (err) {
    showError(main, `Impossible de charger ce guide (data/guides/${id}.json). ${err.message}`);
    return;
  }

  document.title = `${guide.eyebrow ? '' : ''}${(guide.title || 'Guide').replace(/<br\s*\/?>/gi, ' ')} — Bibliothèque de Guides`;

  const chaptersHtml = (guide.chapters || []).map(chapterHtml).join('');

  main.innerHTML = `
    <div class="hero">
      <div class="eyebrow">${escapeHtml(guide.eyebrow || '')}</div>
      <h1>${renderRichText(guide.title || '')}</h1>
      <p class="description">${escapeHtml(guide.description || '')}</p>
      ${guide.howToRead ? `<div class="howto">📌 <b>Comment lire ce guide :</b> ${renderRichText(guide.howToRead)}</div>` : ''}
    </div>
    <div class="wrap">
      ${chaptersHtml}
    </div>
    <div class="footer">GUIDE GÉNÉRÉ À PARTIR D'UN PDF · DÉPLIE CHAQUE CHAPITRE POUR NAVIGUER</div>
  `;

  main.addEventListener('click', async (e) => {
    const btn = e.target.closest('.copy-btn');
    if (!btn) return;
    const text = btn.dataset.code || '';
    try {
      await navigator.clipboard.writeText(text);
      btn.classList.add('copied');
      btn.textContent = '✓';
      setTimeout(() => { btn.classList.remove('copied'); btn.textContent = '⧉'; }, 1500);
    } catch (err) {
      btn.textContent = '✗';
      setTimeout(() => { btn.textContent = '⧉'; }, 1500);
    }
  });
}
