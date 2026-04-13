import './styles.css';
import { registerSW } from 'virtual:pwa-register';
import { buildLevel, type LevelSpec } from './game';
import { renderLevel } from './render';
import {
  formatDurationMs,
  loadBest,
  saveBestIfBetter,
  type BestRecord,
} from './storage';

registerSW({ immediate: true });

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app missing');

app.innerHTML = `
  <div class="shell">
    <header class="topbar">
      <div class="brand">Color Hunter</div>
      <div class="hud" id="hud" hidden>
        <span>第 <strong id="level-num">1</strong> 关</span>
        <span class="time" id="time-remain">15.0</span><span class="time-unit"> 秒</span>
      </div>
    </header>
    <main class="stage">
      <section class="panel" id="menu-panel">
        <h1>找出异色</h1>
        <p>每关 15 秒。点错一次扣 1 秒。色差会越来越小。</p>
        <button type="button" class="btn" id="btn-start">开始</button>
      </section>
      <section class="board-wrap" id="game-panel" hidden>
        <div id="board-host"></div>
      </section>
    </main>
    <footer class="foot" id="best-line">最高纪录：读取中…</footer>
  </div>
`;

const menuPanel = document.querySelector<HTMLElement>('#menu-panel')!;
const gamePanel = document.querySelector<HTMLElement>('#game-panel')!;
const boardHost = document.querySelector<HTMLElement>('#board-host')!;
const btnStart = document.querySelector<HTMLButtonElement>('#btn-start')!;
const hud = document.querySelector<HTMLElement>('#hud')!;
const levelNum = document.querySelector<HTMLElement>('#level-num')!;
const timeRemain = document.querySelector<HTMLElement>('#time-remain')!;
const bestLine = document.querySelector<HTMLElement>('#best-line')!;

let overlayEl: HTMLDivElement | null = null;

function renderBestLine() {
  const b = loadBest();
  if (!b) {
    bestLine.textContent = '最高纪录：尚无';
    return;
  }
  bestLine.textContent = `最高纪录：第 ${b.maxLevel} 关 · ${formatDurationMs(b.totalTimeMs)}`;
}

renderBestLine();

let playing = false;
let level = 1;
let deadlineMs = 0;
let runStartMs = 0;
let rafId = 0;
let unmountBoard: (() => void) | null = null;
let currentSpec: LevelSpec | null = null;

function stopLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
}

function loop() {
  if (!playing) return;
  const remS = (deadlineMs - performance.now()) / 1000;
  if (remS <= 0) {
    timeRemain.textContent = '0.0';
    endRun(level);
    return;
  }
  timeRemain.textContent = remS.toFixed(1);
  rafId = requestAnimationFrame(loop);
}

function teardownBoard() {
  if (unmountBoard) {
    unmountBoard();
    unmountBoard = null;
  }
  currentSpec = null;
}

function mountLevel() {
  teardownBoard();
  currentSpec = buildLevel(level);
  levelNum.textContent = String(level);
  unmountBoard = renderLevel(boardHost, currentSpec, onPick);
  deadlineMs = performance.now() + 15_000;
  stopLoop();
  rafId = requestAnimationFrame(loop);
}

function onPick(index: number) {
  if (!playing || !currentSpec) return;
  if (index === currentSpec.oddIndex) {
    level += 1;
    mountLevel();
    return;
  }
  deadlineMs -= 1000;
  if (deadlineMs <= performance.now()) {
    timeRemain.textContent = '0.0';
    endRun(level);
  }
}

function showOverlay(title: string, bodyHtml: string) {
  if (!overlayEl) {
    overlayEl = document.createElement('div');
    overlayEl.className = 'overlay';
    overlayEl.innerHTML = `
      <div class="overlay-card" role="dialog" aria-modal="true">
        <h2 id="ov-title"></h2>
        <div id="ov-body"></div>
        <button type="button" class="btn" id="ov-btn">再来一局</button>
      </div>
    `;
    document.body.appendChild(overlayEl);
    overlayEl.querySelector('#ov-btn')!.addEventListener('click', () => {
      overlayEl!.hidden = true;
      resetToMenu();
    });
  }
  overlayEl.hidden = false;
  overlayEl.querySelector<HTMLElement>('#ov-title')!.textContent = title;
  overlayEl.querySelector<HTMLElement>('#ov-body')!.innerHTML = bodyHtml;
}

function endRun(failedAtLevel: number) {
  playing = false;
  stopLoop();
  teardownBoard();

  const totalTimeMs = performance.now() - runStartMs;
  const record: BestRecord = { maxLevel: failedAtLevel, totalTimeMs };
  const improved = saveBestIfBetter(record);
  renderBestLine();

  const best = loadBest();
  const rankNote =
    improved && best
      ? '<p class="stat-line"><span class="label">已刷新本地最高分。</span></p>'
      : '';

  showOverlay(
    '时间到',
    `
      <p class="stat-line"><span class="label">到达关卡</span> 第 ${failedAtLevel} 关</p>
      <p class="stat-line"><span class="label">本局用时</span> ${formatDurationMs(totalTimeMs)}</p>
      ${best ? `<p class="stat-line"><span class="label">最高纪录</span> 第 ${best.maxLevel} 关 · ${formatDurationMs(best.totalTimeMs)}</p>` : ''}
      ${rankNote}
    `,
  );

  hud.hidden = true;
  gamePanel.hidden = true;
  menuPanel.hidden = false;
}

function startRun() {
  playing = true;
  level = 1;
  runStartMs = performance.now();
  menuPanel.hidden = true;
  gamePanel.hidden = false;
  hud.hidden = false;
  mountLevel();
}

function resetToMenu() {
  playing = false;
  stopLoop();
  teardownBoard();
  menuPanel.hidden = false;
  gamePanel.hidden = true;
  hud.hidden = true;
}

btnStart.addEventListener('click', () => {
  startRun();
});
