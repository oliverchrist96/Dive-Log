// Open Location Code ("Plus Codes"), an open standard: https://github.com/google/open-location-code
// Encodes coordinates offline into a code like 7JVW52GR+2V (about 14 x 14 m) or 11 digits (about 3 x 3 m).
const A = '23456789CFGHJMPQRVWX';
const PAIR_LAT = 8000; // units per degree after 5 pairs (10 digits)
const GRID_ROWS = 5;
const GRID_COLS = 4;

export function encode(lat, lng, length = 11) {
  lat = Math.min(90, Math.max(-90, lat));
  lng = (((lng + 180) % 360) + 360) % 360 - 180;
  const grid = length > 10;
  // Work in integer units to avoid floating point drift.
  let la = Math.floor(Math.round((lat + 90) * PAIR_LAT * GRID_ROWS * 1e6) / 1e6);
  let ln = Math.floor(Math.round((lng + 180) * PAIR_LAT * GRID_COLS * 1e6) / 1e6);
  la = Math.min(la, 180 * PAIR_LAT * GRID_ROWS - 1);
  let g = '';
  if (grid) g = A[(la % GRID_ROWS) * GRID_COLS + (ln % GRID_COLS)];
  la = Math.floor(la / GRID_ROWS);
  ln = Math.floor(ln / GRID_COLS);
  let pairs = '';
  for (let i = 0; i < 5; i++) {
    pairs = A[la % 20] + A[ln % 20] + pairs;
    la = Math.floor(la / 20);
    ln = Math.floor(ln / 20);
  }
  const digits = Math.min(length, 10);
  const body = pairs.slice(0, digits).padEnd(8, '0');
  return body.slice(0, 8) + '+' + body.slice(8) + g;
}

export function isFull(code) {
  return /^[23456789C][23456789CFGHJMPQRV][23456789CFGHJMPQRVWX]{6}\+([23456789CFGHJMPQRVWX]{2,3})?$/i.test(code.trim());
}

// Returns the center of the code's area as [lat, lng], or null.
export function decode(code) {
  code = code.trim().toUpperCase();
  if (!isFull(code)) return null;
  const c = code.replace('+', '');
  let la = 0, ln = 0, unitLa = 20, unitLn = 20;
  const pairs = Math.min(c.length, 10);
  for (let i = 0; i < pairs; i += 2) {
    la += A.indexOf(c[i]) * unitLa;
    ln += A.indexOf(c[i + 1]) * unitLn;
    if (i + 2 < pairs) { unitLa /= 20; unitLn /= 20; }
  }
  if (c.length > 10) {
    const d = A.indexOf(c[10]);
    unitLa /= GRID_ROWS;
    unitLn /= GRID_COLS;
    la += Math.floor(d / GRID_COLS) * unitLa;
    ln += (d % GRID_COLS) * unitLn;
  }
  return [la - 90 + unitLa / 2, ln - 180 + unitLn / 2];
}
