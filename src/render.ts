import type { AnimalId, LevelSpec } from './game';

/** Stable small jitter per cell (degrees). */
function cellTilt(index: number, level: number): number {
  const x = index * 92821 + level * 48271;
  return ((x % 17) - 8) * 0.45;
}

/** Single-hue silhouettes so only the cell tint differs between normal / odd. */
function animalMarkup(animal: AnimalId, fill: string): string {
  const s = 'stroke="none"';
  const o = (a: number) => `fill-opacity="${a}"`;

  switch (animal) {
    case 'cat':
      return `
        <g ${s}>
          <path fill="${fill}" d="M26 44 L20 14 L40 32 Z M60 32 L80 14 L74 44 Z" />
          <ellipse fill="${fill}" cx="50" cy="58" rx="36" ry="32" />
          <ellipse fill="${fill}" ${o(0.22)} cx="50" cy="62" rx="14" ry="10" />
        </g>
      `;
    case 'dog':
      return `
        <g ${s}>
          <path fill="${fill}" d="M20 40 Q16 18 34 24 Q42 14 50 16 Q58 14 66 24 Q84 18 80 40 Q86 62 72 76 Q50 88 28 76 Q14 62 20 40 Z" />
          <ellipse fill="${fill}" ${o(0.25)} cx="38" cy="46" rx="5" ry="6" />
          <ellipse fill="${fill}" ${o(0.25)} cx="62" cy="46" rx="5" ry="6" />
        </g>
      `;
    case 'rabbit':
      return `
        <g ${s}>
          <ellipse fill="${fill}" cx="30" cy="30" rx="10" ry="24" />
          <ellipse fill="${fill}" cx="70" cy="30" rx="10" ry="24" />
          <ellipse fill="${fill}" cx="50" cy="64" rx="34" ry="30" />
          <ellipse fill="${fill}" ${o(0.2)} cx="42" cy="58" rx="5" ry="6" />
          <ellipse fill="${fill}" ${o(0.2)} cx="58" cy="58" rx="5" ry="6" />
        </g>
      `;
    case 'bird':
      return `
        <g ${s}>
          <ellipse fill="${fill}" cx="54" cy="54" rx="32" ry="28" />
          <circle fill="${fill}" cx="46" cy="48" r="20" />
          <polygon fill="${fill}" points="68 44 92 52 68 60" />
          <polygon fill="${fill}" ${o(0.2)} points="28 64 16 72 26 76" />
        </g>
      `;
    case 'bear':
      return `
        <g ${s}>
          <circle fill="${fill}" cx="24" cy="34" r="16" />
          <circle fill="${fill}" cx="76" cy="34" r="16" />
          <circle fill="${fill}" cx="50" cy="60" r="38" />
          <circle fill="${fill}" ${o(0.28)} cx="38" cy="54" r="6" />
          <circle fill="${fill}" ${o(0.28)} cx="62" cy="54" r="6" />
        </g>
      `;
    case 'fox':
      return `
        <g ${s}>
          <path fill="${fill}" d="M24 74 L34 20 L50 42 L66 20 L76 74 Q50 86 24 74 Z" />
          <polygon fill="${fill}" ${o(0.22)} points="50 56 46 66 54 66" />
        </g>
      `;
    default: {
      const _e: never = animal;
      return _e;
    }
  }
}

export function renderLevel(
  host: HTMLElement,
  spec: LevelSpec,
  onPick: (index: number) => void,
): () => void {
  host.textContent = '';
  const board = document.createElement('div');
  board.className = 'board';
  board.style.setProperty('--cols', String(spec.cols));
  board.style.setProperty('--rows', String(spec.rows));

  let idx = 0;
  for (let r = 0; r < spec.rows; r++) {
    const row = document.createElement('div');
    row.className = 'board-row';
    if (r % 2 === 1) row.classList.add('board-row--stagger');

    for (let c = 0; c < spec.cols; c++) {
      const i = idx++;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cell';
      btn.dataset.index = String(i);
      const fill = i === spec.oddIndex ? spec.oddFill : spec.baseFill;
      const tilt = cellTilt(i, spec.level);
      btn.style.setProperty('--tilt', `${tilt}deg`);
      btn.innerHTML = `
        <svg class="shape" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          ${animalMarkup(spec.animal, fill)}
        </svg>
      `;
      btn.addEventListener('click', () => onPick(i));
      row.appendChild(btn);
    }

    board.appendChild(row);
  }

  host.appendChild(board);

  requestAnimationFrame(() => {
    board.classList.add('board--shown');
  });

  return () => {
    host.textContent = '';
  };
}
