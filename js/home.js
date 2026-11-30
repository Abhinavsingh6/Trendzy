/* home.js - featured looks and "Look of the day" (feature 2). */
(async function () {
  const data = await Trendzy.load();
  if (!data.ok) return;
  const looks = data.looks;

  // Hero board: three featured looks, built with DOM methods
  const board = document.getElementById('board');
  [2, 5, 9].forEach(id => {
    const l = looks.find(x => x.id === id);
    const fig = document.createElement('figure');
    fig.innerHTML = outfitSVG(l.colours, l.shape);
    fig.setAttribute('aria-label', l.name);
    board.appendChild(fig);
  });

  // Category counts on the cards
  document.querySelectorAll('[data-count]').forEach(el => {
    const n = looks.filter(l => l.category === el.dataset.count).length;
    el.textContent = n + ' looks';
  });

  // Look of the day: shuffle button picks a random look
  const box = document.getElementById('lotd');
  function show(l) {
    box.innerHTML = outfitSVG(l.colours, l.shape) +
      '<div><div class="tags"><span class="tag">' + l.category + '</span><span class="tag">' + l.season + '</span></div>' +
      '<h3 style="margin-top:8px">' + l.name + '</h3><ul>' + l.pieces.map(p => '<li>' + p + '</li>').join('') + '</ul>' +
      '<p class="tip">' + l.tip + '</p></div>';
  }
  const dayIndex = new Date().getDate() % looks.length;
  show(looks[dayIndex]);
  document.getElementById('shuffleBtn').addEventListener('click', () => {
    show(looks[Math.floor(Math.random() * looks.length)]);
  });
})();
