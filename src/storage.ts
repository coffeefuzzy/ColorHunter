const STORAGE_KEY = 'color-hunter-best-v1';

export type BestRecord = {
  maxLevel: number;
  totalTimeMs: number;
};

export function loadBest(): BestRecord | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'maxLevel' in parsed &&
      'totalTimeMs' in parsed &&
      typeof (parsed as BestRecord).maxLevel === 'number' &&
      typeof (parsed as BestRecord).totalTimeMs === 'number'
    ) {
      return { maxLevel: (parsed as BestRecord).maxLevel, totalTimeMs: (parsed as BestRecord).totalTimeMs };
    }
  } catch {
    /* ignore */
  }
  return null;
}

/** Returns true if the new record replaces the stored one. */
export function saveBestIfBetter(candidate: BestRecord): boolean {
  const prev = loadBest();
  if (!prev || isBetter(candidate, prev)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(candidate));
    return true;
  }
  return false;
}

export function isBetter(a: BestRecord, b: BestRecord): boolean {
  if (a.maxLevel !== b.maxLevel) return a.maxLevel > b.maxLevel;
  return a.totalTimeMs < b.totalTimeMs;
}

export function formatDurationMs(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m <= 0) return `${s} 秒`;
  return `${m} 分 ${r} 秒`;
}
