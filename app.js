const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function artworkLink(artwork) {
  return `artwork.html?id=${encodeURIComponent(artwork.id)}`;
}

function placeholder(artwork, extraClass = '') {
  const tone = (Number(artwork.id) - 1) % 6 + 1;
  return `<div class="art-placeholder tone-${tone} ${extraClass}" aria-label="Artwork image placeholder">
    <span class="placeholder-label">IMAGE NOT AVAILABLE</span><span class="placeholder-number">A — ${escapeHTML(artwork.id)}</span>
  </div>`;
}

function renderCollection(artworks) {
  const grid = document.querySelector('#art-grid');
  const search = document.querySelector('#search');
  const location = document.querySelector('#location-filter');
  const condition = document.querySelector('#condition-filter');
  document.querySelector('#total-count').textContent = String(artworks.length).padStart(2, '0');

  function populate(select, values) {
    [...new Set(values)].sort().forEach(value => select.add(new Option(value, value)));
  }
  populate(location, artworks.map(artwork => artwork.location));
  populate(condition, artworks.map(artwork => artwork.condition));

  function update() {
    const query = search.value.trim().toLocaleLowerCase();
    const filtered = artworks.filter(artwork =>
      (artwork.title.toLocaleLowerCase().includes(query) || artwork.artist.toLocaleLowerCase().includes(query)) &&
      (!location.value || artwork.location === location.value) &&
      (!condition.value || artwork.condition === condition.value)
    );
    document.querySelector('#results-count').textContent = `SHOWING ${filtered.length} OF ${artworks.length} WORKS`;
    document.querySelector('#empty-state').hidden = filtered.length !== 0;
    grid.innerHTML = filtered.map(artwork => `<a class="art-card" href="${artworkLink(artwork)}">
      ${placeholder(artwork)}
      <div class="card-info"><div><p class="card-artist">${escapeHTML(artwork.artist)}</p><h3>${escapeHTML(artwork.title)}</h3><p class="card-medium">${escapeHTML(artwork.medium)}, ${escapeHTML(artwork.year)}</p></div><span class="card-arrow" aria-hidden="true">↗</span></div>
      <div class="card-meta"><span>${escapeHTML(artwork.location)}</span><span class="condition"><span class="condition-dot ${artwork.condition === 'Fair' || artwork.condition === 'Poor' ? 'needs-care' : ''}"></span>${escapeHTML(artwork.condition)}</span></div>
    </a>`).join('');
  }
  search.addEventListener('input', update);
  location.addEventListener('change', update);
  condition.addEventListener('change', update);
  update();
}

function renderArtwork(artworks) {
  const container = document.querySelector('#artwork-detail');
  const id = new URLSearchParams(window.location.search).get('id');
  const artwork = artworks.find(item => item.id === id);
  if (!artwork) {
    container.innerHTML = '<div class="empty-state"><h1>Artwork not found.</h1><p>This work is not in the collection.</p><a class="text-link" href="index.html">Explore the collection →</a></div>';
    return;
  }
  document.title = `${artwork.title} — The Art Archive`;
  const fields = [
    ['Artist', artwork.artist], ['Year', artwork.year], ['Medium', artwork.medium],
    ['Size', artwork.size], ['Storage location', artwork.location], ['Condition', artwork.condition],
    ['Insured value', currency.format(artwork.insuredValue)]
  ];
  container.innerHTML = `<div class="detail-layout">
    ${placeholder(artwork, 'detail-placeholder')}
    <div class="detail-copy"><p class="eyebrow">WORK ${escapeHTML(artwork.id)} / ${artworks.length}</p>
      <h1>${escapeHTML(artwork.title)}</h1><p class="detail-artist">${escapeHTML(artwork.artist)}, ${escapeHTML(artwork.year)}</p>
      <dl class="detail-fields">${fields.map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHTML(value)}</dd></div>`).join('')}</dl>
      <div class="detail-note"><p class="eyebrow">A NOTE ON THE WORK</p><p>${escapeHTML(artwork.note)}</p></div>
    </div>
  </div>`;
}

function renderSummary(artworks) {
  const total = artworks.reduce((sum, artwork) => sum + artwork.insuredValue, 0);
  const locations = new Map();
  artworks.forEach(artwork => locations.set(artwork.location, (locations.get(artwork.location) || 0) + artwork.insuredValue));
  const conservation = artworks.filter(artwork => artwork.condition === 'Fair' || artwork.condition === 'Poor');
  document.querySelector('#summary-content').innerHTML = `<div class="summary-stats">
    <div><p class="eyebrow">TOTAL INSURED VALUE</p><strong>${currency.format(total)}</strong><span>Across the entire collection</span></div>
    <div><p class="eyebrow">ARTWORKS</p><strong>${String(artworks.length).padStart(2, '0')}</strong><span>Works in the archive</span></div>
    <div><p class="eyebrow">NEEDING ATTENTION</p><strong>${String(conservation.length).padStart(2, '0')}</strong><span>Works to review</span></div>
  </div>
  <div class="summary-columns">
    <section><p class="eyebrow">WHERE THE WORKS ARE</p><h2>Value by location</h2><p class="section-copy">Insured value, grouped by storage location.</p>
      <div class="summary-list">${[...locations.entries()].sort((a, b) => b[1] - a[1]).map(([location, value]) => `<div class="location-row"><div><span>${escapeHTML(location)}</span><strong>${currency.format(value)}</strong></div><div class="value-track"><span style="width: ${total ? value / total * 100 : 0}%"></span></div></div>`).join('')}</div>
    </section>
    <section><p class="eyebrow">CARING FOR THE COLLECTION</p><h2>Needs attention <span class="count">${String(conservation.length).padStart(2, '0')}</span></h2><p class="section-copy">Works in fair or poor condition that may need conservation.</p>
      <div class="summary-list">${conservation.length ? conservation.map(artwork => `<a class="conservation-row" href="${artworkLink(artwork)}"><div><strong>${escapeHTML(artwork.title)}</strong><span>${escapeHTML(artwork.artist)} · ${escapeHTML(artwork.location)}</span></div><span class="care-badge">${escapeHTML(artwork.condition)} &nbsp; ↗</span></a>`).join('') : '<p>No works currently need attention.</p>'}</div>
    </section>
  </div>`;
}

fetch('artworks.json')
  .then(response => {
    if (!response.ok) throw new Error('Unable to load artwork data');
    return response.json();
  })
  .then(artworks => {
    const page = document.body.dataset.page;
    if (page === 'collection') renderCollection(artworks);
    if (page === 'artwork') renderArtwork(artworks);
    if (page === 'summary') renderSummary(artworks);
  })
  .catch(() => {
    const page = document.body.dataset.page;
    if (page === 'collection') {
      document.querySelector('#results-count').textContent = 'COLLECTION UNAVAILABLE';
      document.querySelector('#error-state').hidden = false;
    } else {
      document.querySelector(page === 'artwork' ? '#artwork-detail' : '#summary-content').textContent = 'Unable to load the collection. Please serve the site through a local web server and try again.';
    }
  });
