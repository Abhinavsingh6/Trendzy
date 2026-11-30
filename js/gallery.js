/* gallery.js - XML-driven gallery: filter, search, sort, save looks, popup view, XML well-formed check. */
(async function () {
  const data = await Trendzy.load();
  const status = document.getElementById('xmlStatus');
  const grid = document.getElementById('grid');

  // ----- XML status panel (demonstrates well-formedness) -----
  document.getElementById('xmlDot').className = 'dot ' + (data.ok ? 'ok' : 'bad');
  status.textContent = data.ok
    ? 'XML is well-formed: ' + data.looks.length + ' looks loaded from ' + data.source
    : 'XML is NOT well-formed: ' + data.message;
  document.getElementById('xmlRaw').textContent = data.text;

  // Button parses a deliberately broken XML string to show the error that a parser reports
  document.getElementById('breakBtn').addEventListener('click', () => {
    const bad = '<catalogue><look id="1"><name>Test</look></catalogue>';
    const r = Trendzy.parseXML(bad);
    const out = document.getElementById('breakOut');
    out.className = 'error';
    out.textContent = r.ok ? 'Unexpectedly parsed.' : 'Broken XML rejected: ' + r.message;
  });
  document.getElementById('goodBtn').addEventListener('click', () => {
    const r = Trendzy.parseXML(data.text);
    const out = document.getElementById('breakOut');
    out.className = 'muted';
    out.textContent = r.ok ? 'looks.xml parsed again with no errors: it is well-formed.' : r.message;
  });

  if (!data.ok) { grid.innerHTML = '<p class="empty">The catalogue could not be loaded.</p>'; return; }

  // ----- Filters -----
  const looks = data.looks;
  const state = { cat: 'All', season: 'All', q: '', sort: 'default', savedOnly: false };
  const saved = Trendzy.getSaved();
  const cats = ['All', ...new Set(looks.map(l => l.category))];

  // Allow links like gallery.html#Festive
  const hash = decodeURIComponent(location.hash.slice(1));
  if (cats.includes(hash)) state.cat = hash;

  const chipBox = document.getElementById('catChips');
  function drawChips() {
    chipBox.innerHTML = cats.map(c => '<button class="chip" type="button" data-c="' + c + '" aria-pressed="' + (state.cat === c) + '">' + c + '</button>').join('');
  }
  chipBox.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    state.cat = b.dataset.c; drawChips(); draw();
  });

  document.getElementById('season').addEventListener('change', e => { state.season = e.target.value; draw(); });
  document.getElementById('search').addEventListener('input', e => { state.q = e.target.value.trim().toLowerCase(); draw(); });
  document.getElementById('sort').addEventListener('change', e => { state.sort = e.target.value; draw(); });
  document.getElementById('savedOnly').addEventListener('change', e => { state.savedOnly = e.target.checked; draw(); });
  document.getElementById('resetBtn').addEventListener('click', () => {
    Object.assign(state, { cat: 'All', season: 'All', q: '', sort: 'default', savedOnly: false });
    document.getElementById('season').value = 'All';
    document.getElementById('search').value = '';
    document.getElementById('sort').value = 'default';
    document.getElementById('savedOnly').checked = false;
    drawChips(); draw();
  });

  function draw() {
    let list = looks.filter(l =>
      (state.cat === 'All' || l.category === state.cat) &&
      (state.season === 'All' || l.season === state.season) &&
      (!state.savedOnly || saved.has(l.id)) &&
      (!state.q || (l.name + ' ' + l.pieces.join(' ') + ' ' + l.category).toLowerCase().includes(state.q))
    );
    if (state.sort === 'low') list.sort((a, b) => a.price - b.price);
    if (state.sort === 'high') list.sort((a, b) => b.price - a.price);
    if (state.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    document.getElementById('count').textContent = 'Showing ' + list.length + ' of ' + looks.length + ' looks';
    grid.innerHTML = list.length
      ? list.map(l => Trendzy.cardHTML(l, saved)).join('')
      : '<p class="empty" style="grid-column:1/-1">No looks match these filters. Try clearing the search or choosing another season.</p>';
  }

  // ----- Save and view (event delegation) -----
  const dlg = document.getElementById('lookDialog');
  grid.addEventListener('click', e => {
    const s = e.target.closest('[data-save]');
    if (s) {
      const id = Number(s.dataset.save);
      saved.has(id) ? saved.delete(id) : saved.add(id);
      Trendzy.setSaved(saved); updateSavedCount();
      s.setAttribute('aria-pressed', saved.has(id));
      s.textContent = saved.has(id) ? '♥' : '♡';
      if (state.savedOnly) draw();
      return;
    }
    const v = e.target.closest('[data-view]');
    if (v) {
      const l = looks.find(x => x.id === Number(v.dataset.view));
      document.getElementById('dlgBody').innerHTML = outfitSVG(l.colours, l.shape) +
        '<div><div class="tags"><span class="tag">' + l.category + '</span><span class="tag">' + l.season + '</span><span class="tag">' + l.vibe + '</span></div>' +
        '<h3 id="dlgTitle" style="margin-top:8px">' + l.name + '</h3><p class="price" style="margin:6px 0">' + Trendzy.money(l.price) + '</p>' +
        '<ul>' + l.pieces.map(p => '<li>' + p + '</li>').join('') + '</ul><p class="tip">' + l.tip + '</p></div>';
      dlg.showModal();
    }
  });
  document.getElementById('dlgClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  drawChips(); draw();
})();
