/* stylist.js - outfit finder (feature 5) and style quiz with scoring (feature 6). */
(async function () {
  const data = await Trendzy.load();
  if (!data.ok) return;
  const looks = data.looks;

  // ---------- Outfit finder ----------
  const out = document.getElementById('finderResult');
  function showLook(l, note, target) {
    target.innerHTML = outfitSVG(l.colours, l.shape) +
      '<div><div class="tags"><span class="tag">' + l.category + '</span><span class="tag">' + l.season + '</span></div>' +
      '<h3 style="margin-top:8px">' + l.name + '</h3>' +
      (note ? '<p class="muted" style="font-size:.88rem">' + note + '</p>' : '') +
      '<ul>' + l.pieces.map(p => '<li>' + p + '</li>').join('') + '</ul>' +
      '<p class="price">' + Trendzy.money(l.price) + '</p><p class="tip">' + l.tip + '</p></div>';
  }
  document.getElementById('finderForm').addEventListener('submit', e => {
    e.preventDefault();
    const occ = document.getElementById('occ').value;
    const wx = document.getElementById('wx').value;
    const budget = Number(document.getElementById('budget').value);
    let pool = looks.filter(l => l.category === occ && l.price <= budget);
    if (!pool.length) {
      out.innerHTML = '<p class="empty" style="grid-column:1/-1">No ' + occ + ' look under ' + Trendzy.money(budget) + '. Raise the budget a little.</p>';
      return;
    }
    const exact = pool.find(l => l.season === wx);
    const pick = exact || pool[0];
    showLook(pick, exact ? 'Matches your weather and budget.' : 'Closest match. Add or remove a layer for the weather.', out);
  });
  const rng = document.getElementById('budget'), rngOut = document.getElementById('budgetOut');
  const syncBudget = () => { rngOut.textContent = Trendzy.money(Number(rng.value)); };
  rng.addEventListener('input', syncBudget); syncBudget();
  document.getElementById('finderForm').dispatchEvent(new Event('submit', { cancelable: true }));

  // ---------- Style quiz ----------
  const QUIZ = [
    { q: 'Your ideal weekend plan?', a: [['Brunch and a bookshop', 'classic'], ['Skate park and street food', 'street'], ['Dinner with candles', 'romantic'], ['Concert front row', 'bold']] },
    { q: 'Pick a colour mood.', a: [['Navy and cream', 'classic'], ['Grey and black', 'street'], ['Wine and gold', 'romantic'], ['Orange and yellow', 'bold']] },
    { q: 'Your go-to shoes?', a: [['Leather loafers', 'classic'], ['Chunky sneakers', 'street'], ['Block heels', 'romantic'], ['Metallic anything', 'bold']] },
    { q: 'How do you feel about patterns?', a: [['Minimal, one at most', 'classic'], ['Graphic prints', 'street'], ['Soft florals', 'romantic'], ['The louder the better', 'bold']] },
    { q: 'Pick a bag.', a: [['Structured tote', 'classic'], ['Backpack or crossbody', 'street'], ['Mini clutch', 'romantic'], ['Statement colour bag', 'bold']] }
  ];
  const NAMES = { classic: 'The Classic', street: 'The Street Runner', romantic: 'The Romantic', bold: 'The Bold Statement' };
  const DESC = {
    classic: 'You like clean lines, tonal colours and clothes that last.',
    street: 'You like comfort, layers and clean sneakers.',
    romantic: 'You like flowing fabrics, rich colours and a little shine.',
    bold: 'You like colour, contrast and being noticed.'
  };
  const form = document.getElementById('quizForm');
  const bar = document.getElementById('quizBar');
  const qOut = document.getElementById('quizResult');
  form.innerHTML = QUIZ.map((item, i) =>
    '<fieldset><legend>' + (i + 1) + '. ' + item.q + '</legend>' +
    item.a.map((o, j) => '<label class="option"><input type="radio" name="q' + i + '" value="' + o[1] + '" required> ' + o[0] + '</label>').join('') +
    '</fieldset>').join('') +
    '<div class="btn-row" style="margin-top:0"><button class="btn" type="submit">See my style</button><button class="btn secondary" type="reset" id="quizReset">Start over</button></div>';

  form.addEventListener('change', () => {
    const done = QUIZ.filter((_, i) => form.querySelector('input[name="q' + i + '"]:checked')).length;
    bar.style.width = (done / QUIZ.length * 100) + '%';
  });
  form.addEventListener('reset', () => { bar.style.width = '0'; qOut.innerHTML = ''; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const score = { classic: 0, street: 0, romantic: 0, bold: 0 };
    QUIZ.forEach((_, i) => { score[form.querySelector('input[name="q' + i + '"]:checked').value]++; });
    const best = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
    const picks = looks.filter(l => l.vibe === best).slice(0, 3);
    qOut.innerHTML = '<div class="summary"><p class="eyebrow">Your style</p><h3>' + NAMES[best] + '</h3><p>' + DESC[best] + '</p>' +
      '<p class="muted" style="margin-top:6px">Score: ' + Object.keys(score).map(k => k + ' ' + score[k]).join(' · ') + '</p></div>' +
      '<div class="grid" style="margin-top:16px">' + picks.map(l => Trendzy.cardHTML(l, Trendzy.getSaved())).join('') + '</div>';
    qOut.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  qOut.addEventListener('click', e => {
    const s = e.target.closest('[data-save]'); if (!s) return;
    const saved = Trendzy.getSaved(), id = Number(s.dataset.save);
    saved.has(id) ? saved.delete(id) : saved.add(id);
    Trendzy.setSaved(saved); updateSavedCount();
    s.setAttribute('aria-pressed', saved.has(id)); s.textContent = saved.has(id) ? '♥' : '♡';
  });
})();
