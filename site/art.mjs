export function globe() {
  const land = [
    [
      [-18, 33],
      [9, 37],
      [36, 31],
      [47, 10],
      [36, -5],
      [34, -23],
      [19, -35],
      [11, -26],
      [7, -3],
      [-11, 5],
      [-17, 23],
    ],
    [
      [-9, 36],
      [-9, 45],
      [8, 56],
      [6, 66],
      [29, 71],
      [40, 65],
      [74, 74],
      [128, 71],
      [153, 61],
      [138, 47],
      [125, 42],
      [122, 21],
      [108, 10],
      [103, 1],
      [98, 14],
      [87, 22],
      [78, 6],
      [69, 24],
      [55, 25],
      [50, 15],
      [40, 14],
      [31, 39],
      [22, 39],
      [9, 44],
      [0, 38],
    ],
    [
      [112, -21],
      [132, -12],
      [151, -23],
      [147, -36],
      [116, -35],
    ],
    [
      [43, -12],
      [51, -14],
      [46, -27],
    ],
    [
      [94, 4],
      [122, -4],
      [130, -9],
      [108, -8],
    ],
    [
      [130, 32],
      [145, 45],
      [140, 34],
    ],
    [
      [-8, 51],
      [-5, 59],
      [2, 53],
    ],
  ];
  const inside = (poly, x, y) => {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [a, b] = poly[i],
        [c, d] = poly[j];
      if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit;
    }
    return hit;
  };
  let dots = '';
  for (let y = -95; y < 96; y += 4.2)
    for (let x = -95; x < 96; x += 4.2) {
      if (x * x + y * y >= 9216) continue;
      const lat = (Math.asin(-y / 96) * 180) / Math.PI,
        lon = 50 + (Math.asin(x / Math.sqrt(9216 - y * y)) * 180) / Math.PI;
      if (land.some((p) => inside(p, lon, lat)))
        dots += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.44"/>';
    }
  return `<div class="art" aria-hidden="true"><svg viewBox="0 0 360 154" preserveAspectRatio="xMaxYMid slice">
 <defs><pattern id="net" width="21" height="21" patternUnits="userSpaceOnUse"><path d="M0 21V0H21" fill="none" stroke="#6fc4b7" opacity=".23"/></pattern><radialGradient id="ocean" cx=".33" cy=".31" r=".76"><stop stop-color="#fafffe"/><stop offset=".75" stop-color="#c0ece2"/><stop offset="1" stop-color="#73c9b6"/></radialGradient></defs>
 <path fill="url(#net)" d="M0 0H360V154H0Z"/><g transform="translate(205 97) rotate(-20)" fill="none" stroke="#36aa99"><ellipse rx="181" ry="65" stroke-dasharray="3 5" opacity=".6"/><ellipse rx="147" ry="45"/><circle r="96" fill="url(#ocean)" stroke-opacity=".6"/>
 <g stroke-width=".7" opacity=".4"><ellipse rx="36" ry="96"/><ellipse rx="75" ry="96"/><path d="M0 -96V96M-96 0H96M-83 -48H83M-83 48H83M-48 -83H48"/></g>
 <g fill="#1f9b88" stroke="none" opacity=".68">${dots}</g><path d="M-147 0A147 45 0 0 0 147 0" stroke="#087c70" stroke-width="1.6"/><circle cx="-128" cy="22" r="5" fill="#087768" stroke="white" stroke-width="2"/><circle cx="135" cy="-18" r="5" fill="#f2a755" stroke="white" stroke-width="2"/></g></svg></div>`;
}
