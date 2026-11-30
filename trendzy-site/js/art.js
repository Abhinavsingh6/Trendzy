/* art.js - draws a flat-lay SVG sketch of an outfit from its colours and shape. */
function outfitSVG(c, shape) {
  const shoes = '<ellipse cx="82" cy="236" rx="15" ry="7" fill="' + c.shoes + '"/><ellipse cx="118" cy="236" rx="15" ry="7" fill="' + c.shoes + '"/>';
  const top = '<path d="M70 40 L90 32 Q100 44 110 32 L130 40 L160 70 L142 84 L130 70 L130 120 L70 120 L70 70 L58 84 L40 70 Z" fill="' + c.top + '"/>';
  let body;
  if (shape === 'dress') {
    body = '<path d="M72 36 L90 30 Q100 42 110 30 L128 36 L132 110 L156 218 L44 218 L68 110 Z" fill="' + c.top + '"/>' +
           '<path d="M68 110 L132 110 L131 122 L69 122 Z" fill="' + c.accent + '" opacity=".7"/>';
  } else if (shape === 'skirt') {
    body = top + '<path d="M72 118 L128 118 L152 214 L48 214 Z" fill="' + c.bottom + '"/>';
  } else {
    body = top + '<path d="M72 118 L128 118 L134 222 L108 222 L100 152 L92 222 L66 222 Z" fill="' + c.bottom + '"/>';
  }
  const bag = '<path d="M156 150 q10 -16 20 0" fill="none" stroke="' + c.accent + '" stroke-width="3"/>' +
              '<rect x="152" y="148" width="28" height="24" rx="5" fill="' + c.accent + '"/>';
  return '<svg viewBox="0 0 200 260" role="img" aria-label="Flat-lay sketch of the outfit" xmlns="http://www.w3.org/2000/svg">' +
         '<rect width="200" height="260" fill="' + c.bg + '"/>' + body + shoes + bag + '</svg>';
}
