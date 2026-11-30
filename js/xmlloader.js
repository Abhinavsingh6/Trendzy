/* xmlloader.js - loads data/looks.xml, checks it is well-formed, and converts it into JS objects. */
const Trendzy = {
  /** Parse an XML string. Returns { doc, ok, message } - ok is false when the XML is not well-formed. */
  parseXML(text) {
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    const err = doc.querySelector('parsererror');
    return { doc, ok: !err, message: err ? (err.textContent.match(/error on line[^\n]*?(?=Below|$)/i) || ['XML parse error'])[0].trim() : '' };
  },

  /** Convert <look> elements into plain objects. */
  toLooks(doc) {
    return Array.from(doc.querySelectorAll('look')).map(el => {
      const col = el.querySelector('colours');
      return {
        id: Number(el.getAttribute('id')),
        category: el.getAttribute('category'),
        season: el.getAttribute('season'),
        vibe: el.getAttribute('vibe'),
        name: el.querySelector('name').textContent,
        shape: el.querySelector('shape').textContent,
        price: Number(el.querySelector('price').textContent),
        colours: {
          bg: col.getAttribute('bg'), top: col.getAttribute('top'), bottom: col.getAttribute('bottom'),
          shoes: col.getAttribute('shoes'), accent: col.getAttribute('accent')
        },
        pieces: Array.from(el.querySelectorAll('piece')).map(p => p.textContent),
        tip: el.querySelector('tip').textContent
      };
    });
  },

  /** Fetch the XML file; fall back to the embedded copy when fetch() is blocked (file:// pages). */
  async load() {
    let text, source = 'data/looks.xml';
    try {
      const res = await fetch('data/looks.xml');
      if (!res.ok) throw new Error('HTTP ' + res.status);
      text = await res.text();
    } catch (e) {
      text = window.LOOKS_XML;
      source = 'embedded copy of data/looks.xml (js/looks-data.js)';
    }
    const parsed = Trendzy.parseXML(text);
    return {
      text, source, ok: parsed.ok, message: parsed.message,
      looks: parsed.ok ? Trendzy.toLooks(parsed.doc) : []
    };
  },

  /** Saved look ids are kept in localStorage. */
  getSaved() {
    try { return new Set(JSON.parse(localStorage.getItem('trendzy-saved') || '[]')); }
    catch (e) { return new Set(); }
  },
  setSaved(set) {
    try { localStorage.setItem('trendzy-saved', JSON.stringify([...set])); } catch (e) { /* ignore */ }
  },
  money(n) { return '₹' + n.toLocaleString('en-IN'); },

  /** Build the HTML of one look card. */
  cardHTML(l, saved) {
    const on = saved.has(l.id);
    return '<article class="card" data-id="' + l.id + '">' +
      '<div class="art">' + outfitSVG(l.colours, l.shape) +
      '<button class="heart" type="button" data-save="' + l.id + '" aria-pressed="' + on + '" aria-label="Save ' + l.name + '">' + (on ? '♥' : '♡') + '</button></div>' +
      '<div class="info"><div class="tags"><span class="tag">' + l.category + '</span><span class="tag">' + l.season + '</span></div>' +
      '<h3>' + l.name + '</h3><ul>' + l.pieces.map(p => '<li>' + p + '</li>').join('') + '</ul>' +
      '<div class="card-actions"><span class="price">' + Trendzy.money(l.price) + '</span>' +
      '<button class="small-btn" type="button" data-view="' + l.id + '">View look</button></div></div></article>';
  }
};
