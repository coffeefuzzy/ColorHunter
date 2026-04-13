export type AnimalId = 'cat' | 'dog' | 'rabbit' | 'bird' | 'bear' | 'fox';

export type LevelSpec = {
  level: number;
  count: number;
  cols: number;
  rows: number;
  baseFill: string;
  oddFill: string;
  oddIndex: number;
  animal: AnimalId;
};

const ANIMALS: AnimalId[] = ['cat', 'dog', 'rabbit', 'bird', 'bear', 'fox'];

function randInt(max: number): number {
  return Math.floor(Math.random() * max);
}

function pickAnimal(): AnimalId {
  return ANIMALS[randInt(ANIMALS.length)]!;
}

/** HSL string for CSS */
function hsl(h: number, s: number, l: number): string {
  return `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`;
}

/** Target count from difficulty curve (may be adjusted up to fill a full rectangle). */
export function computeTargetCount(level: number): number {
  const base = 6;
  const step = 1.65;
  const max = 48;
  const n = base + Math.floor((level - 1) * step);
  return Math.min(max, Math.max(4, n));
}

/**
 * Smallest n >= target such that n = cols × rows with cols, rows >= 2 (no single-file strip).
 * So every row is full and the grid has no empty slots.
 */
export function computeFullGrid(level: number): { count: number; cols: number; rows: number } {
  const maxSlots = 48;
  const target = computeTargetCount(level);

  for (let n = target; n <= maxSlots; n++) {
    const pair = factorIntoGrid(n);
    if (pair) return { count: n, cols: pair.cols, rows: pair.rows };
  }

  return { count: 48, cols: 8, rows: 6 };
}

/** Find cols × rows = n with 2 ≤ cols ≤ 10, 2 ≤ rows ≤ 12, prefer aspect closer to square. */
function factorIntoGrid(n: number): { cols: number; rows: number } | null {
  let best: { cols: number; rows: number; score: number } | null = null;
  const maxCols = 10;

  for (let cols = 2; cols <= maxCols; cols++) {
    if (n % cols !== 0) continue;
    const rows = n / cols;
    if (rows < 2 || rows > 12) continue;
    const score = Math.abs(cols - rows);
    if (!best || score < best.score || (score === best.score && cols >= best.cols)) {
      best = { cols, rows, score };
    }
  }

  return best ? { cols: best.cols, rows: best.rows } : null;
}

/** Lightness delta shrinks as level increases; floor keeps late levels playable. */
export function lightnessDeltaForLevel(level: number): number {
  const start = 7.8;
  const step = 0.32;
  return Math.max(0.55, start - (level - 1) * step);
}

export function buildLevel(level: number): LevelSpec {
  const { count, cols, rows } = computeFullGrid(level);
  const oddIndex = randInt(count);

  const hue = Math.random() * 360;
  const sat = 28 + Math.random() * 14;
  const baseL = 52 + Math.random() * 8;
  const dL = lightnessDeltaForLevel(level);
  const oddL = Math.random() < 0.5 ? baseL + dL : baseL - dL;
  const clampedOdd = Math.min(88, Math.max(12, oddL));
  const clampedBase = Math.min(88, Math.max(12, baseL));

  return {
    level,
    count,
    cols,
    rows,
    baseFill: hsl(hue, sat, clampedBase),
    oddFill: hsl(hue, sat, clampedOdd),
    oddIndex,
    animal: pickAnimal(),
  };
}
