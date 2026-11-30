/* collections.js - swatch colour info (feature 3) and sortable comparison table (feature 4). */
(function () {
  // Click a colour swatch to see its name and hex code, and copy the code
  document.querySelectorAll('.swatch').forEach(sw => {
    sw.addEventListener('click', () => {
      const info = sw.closest('.collection').querySelector('.swatch-info');
      const hex = sw.dataset.hex.toUpperCase();
      info.textContent = sw.dataset.name + ' – ' + hex;
      if (navigator.clipboard) navigator.clipboard.writeText(hex).then(() => { info.textContent += ' (copied)'; }).catch(() => {});
    });
    sw.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sw.click(); } });
  });

  // Sortable table: click a header button to sort that column
  const table = document.getElementById('compareTable');
  const tbody = table.tBodies[0];
  let dir = 1, lastCol = -1;
  table.querySelectorAll('th button').forEach(btn => {
    btn.addEventListener('click', () => {
      const col = Number(btn.dataset.col), numeric = btn.dataset.type === 'num';
      dir = (col === lastCol) ? -dir : 1; lastCol = col;
      const rows = Array.from(tbody.rows).sort((a, b) => {
        const x = a.cells[col].dataset.v || a.cells[col].textContent, y = b.cells[col].dataset.v || b.cells[col].textContent;
        return (numeric ? x - y : x.localeCompare(y)) * dir;
      });
      rows.forEach(r => tbody.appendChild(r));
      table.querySelectorAll('th').forEach(th => th.removeAttribute('aria-sort'));
      btn.closest('th').setAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending');
    });
  });
})();
