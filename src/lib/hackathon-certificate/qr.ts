/**
 * A QR code holding a web address: phone cameras open links from these, not
 * from striped barcodes. Byte mode at error-correction level M, up to version
 * 6: 106 letters, more than a certificate's address needs. Follows ISO/IEC
 * 18004.
 */

/** By version: error-correction codewords per block, data codewords per block, and how many blocks. */
const VERSIONS = [[10, 16, 1], [16, 28, 1], [26, 44, 1], [18, 32, 2], [24, 43, 2], [16, 27, 4]] as const;

/** Which modules each of the eight masks turns over. */
const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

// Multiplication in GF(256), which the error correction is worked out in.
const EXP: number[] = [], LOG: number[] = [];
for (let i = 0, v = 1; i < 255; i++, v = (v << 1) ^ (v > 127 ? 0x11d : 0)) {
  EXP[i] = v;
  LOG[v] = i;
}
const times = (a: number, b: number) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

/** A block's error-correction codewords: what is left after dividing it by the generator polynomial. */
function correction(data: number[], count: number): number[] {
  let generator = [1];
  for (let i = 0; i < count; i++) generator = [...generator, 0].map((g, j) => g ^ times(generator[j - 1] ?? 0, EXP[i]));
  const rest = [...data, ...new Array<number>(count).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const lead = rest[i];
    generator.forEach((g, j) => { rest[i + j] ^= times(g, lead); });
  }
  return rest.slice(data.length);
}

/** The text as codewords: its length, its bytes, padding, then the blocks and their error correction woven together. */
function codewords(bytes: number[], [ec, size, count]: (typeof VERSIONS)[number]): number[] {
  const nibbles = [0b0100, bytes.length >> 4, bytes.length & 15, ...bytes.flatMap((b) => [b >> 4, b & 15]), 0];
  const data = Array.from({ length: nibbles.length / 2 }, (_, i) => (nibbles[2 * i] << 4) | nibbles[2 * i + 1]);
  for (let pad = 0xec; data.length < size * count; pad ^= 0xec ^ 0x11) data.push(pad);
  const blocks = Array.from({ length: count }, (_, i) => data.slice(i * size, (i + 1) * size));
  const weave = (rows: number[][]) => rows[0].flatMap((_, i) => rows.map((r) => r[i]));
  return [...weave(blocks), ...weave(blocks.map((b) => correction(b, ec)))];
}

/** How hard a pattern is to read, by the standard's four rules. */
function penalty(grid: boolean[][]): number {
  const lines = [...grid, ...grid.map((_, x) => grid.map((row) => row[x]))].map((line) => line.map(Number).join(""));
  let score = 0, dark = 0;
  for (const line of lines) {
    for (const run of line.match(/0{5,}|1{5,}/g) ?? []) score += run.length - 2;
    score += 40 * (line.match(/(?=10111010000|00001011101)/g) ?? []).length;
  }
  grid.forEach((row, y) => row.forEach((on, x) => {
    if (on) dark++;
    if (x && y && on === row[x - 1] && on === grid[y - 1][x] && on === grid[y - 1][x - 1]) score += 3;
  }));
  return score + 10 * Math.floor(Math.abs((dark * 20) / grid.length ** 2 - 10));
}

/** The code as rows of modules, true for dark. It needs four modules of empty space all round. */
export function qrCode(text: string): boolean[][] {
  const bytes = Array.from(new TextEncoder().encode(text));
  const version = VERSIONS.findIndex(([, size, count]) => bytes.length + 2 <= size * count) + 1;
  if (!version) throw new Error("Too long for this QR code.");
  const size = 17 + 4 * version;
  const fixed = Array.from({ length: size }, () => new Array<boolean | null>(size).fill(null));

  // The parts that are always there: the corner squares, the small one, and the dotted lines.
  const square = (cx: number, cy: number, reach: number, light: number[]) => {
    for (let y = Math.max(0, cy - reach); y <= Math.min(size - 1, cy + reach); y++) {
      for (let x = Math.max(0, cx - reach); x <= Math.min(size - 1, cx + reach); x++) fixed[y][x] = !light.includes(Math.max(Math.abs(x - cx), Math.abs(y - cy)));
    }
  };
  for (const [x, y] of [[3, 3], [size - 4, 3], [3, size - 4]]) square(x, y, 4, [2, 4]);
  if (version > 1) square(size - 7, size - 7, 2, [1]);
  for (let i = 8; i < size - 8; i++) fixed[6][i] = fixed[i][6] = i % 2 === 0;

  // Where the mask's number goes, twice; bit 0 first. The module above the lower copy is always dark.
  const format: [number, number][][] = Array.from({ length: 15 }, (_, i) => [
    i < 6 ? [8, i] : i < 8 ? [8, i + 1] : i === 8 ? [7, 8] : [14 - i, 8],
    i < 8 ? [size - 1 - i, 8] : [8, size - 15 + i],
  ]);
  for (const [x, y] of format.flat()) fixed[y][x] = false;
  fixed[size - 8][8] = true;

  // The data fills the rest, two columns at a time from the right, up and then down.
  const free: [number, number][] = [];
  for (let right = size - 1, up = true; right > 0; right -= right === 8 ? 3 : 2, up = !up) {
    for (let i = 0; i < size; i++) for (const x of [right, right - 1]) {
      const y = up ? size - 1 - i : i;
      if (fixed[y][x] === null) free.push([x, y]);
    }
  }
  const data = codewords(bytes, VERSIONS[version - 1]);
  const candidates = MASKS.map((mask, number) => {
    const grid = fixed.map((row) => row.map(Boolean));
    free.forEach(([x, y], i) => { grid[y][x] = Boolean(((data[i >> 3] ?? 0) >> (7 - (i & 7))) & 1) !== mask(x, y); });
    let check = number;
    for (let i = 0; i < 10; i++) check = (check << 1) ^ ((check >> 9) * 0x537);
    const bits = ((number << 10) | check) ^ 0x5412;
    format.forEach((places, i) => places.forEach(([x, y]) => { grid[y][x] = Boolean((bits >> i) & 1); }));
    return grid;
  });
  const scores = candidates.map(penalty);
  return candidates[scores.indexOf(Math.min(...scores))];
}
