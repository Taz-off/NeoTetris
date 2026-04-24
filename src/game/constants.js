export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;
export const PREVIEW_SIZE = 4;

export const GAME_PHASES = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  OVER: 'over',
};

export const DEFAULT_SETTINGS = {
  progressiveSpeed: true,
  scoreSpeedPower: 3,
  progressiveBlocksSpeed: false,
  blocksSpeedPower: 3,
  progressiveTimeSpeed: false,
  timeSpeedPower: 3,
  animations: true,
  sound: true,
};

export const SPEED_CONFIG = {
  baseInterval: 900,
  minInterval: 110,
  scoreStep: 700,
  blocksStep: 10,
  timeStepMs: 60000,
  powerMultipliers: {
    1: 0.985,
    2: 0.965,
    3: 0.93,
    4: 0.89,
    5: 0.85,
  },
};

export const LOCK_DELAY_MS = 450;
export const CLEAR_ANIMATION_MS = 260;
export const HARD_DROP_EFFECT_MS = 220;
export const SCORE_EVENT_MS = 950;

export const SOFT_DROP_SCORE = 1;
export const HARD_DROP_SCORE = 2;

export const LINE_SCORE_TABLE = [0, 100, 300, 500, 800];

export const PIECE_COLORS = {
  I: {
    fill: '#67e8f9',
    shade: '#0f172a',
    gloss: '#dffcff',
    glow: 'rgba(103, 232, 249, 0.42)',
    trail: 'rgba(103, 232, 249, 0.34)',
  },
  O: {
    fill: '#facc15',
    shade: '#1f2937',
    gloss: '#fff7c2',
    glow: 'rgba(250, 204, 21, 0.4)',
    trail: 'rgba(250, 204, 21, 0.32)',
  },
  T: {
    fill: '#c084fc',
    shade: '#1f1733',
    gloss: '#f6e9ff',
    glow: 'rgba(192, 132, 252, 0.4)',
    trail: 'rgba(192, 132, 252, 0.3)',
  },
  S: {
    fill: '#4ade80',
    shade: '#10261a',
    gloss: '#e9fff1',
    glow: 'rgba(74, 222, 128, 0.38)',
    trail: 'rgba(74, 222, 128, 0.3)',
  },
  Z: {
    fill: '#fb7185',
    shade: '#32141c',
    gloss: '#ffe4ea',
    glow: 'rgba(251, 113, 133, 0.4)',
    trail: 'rgba(251, 113, 133, 0.3)',
  },
  J: {
    fill: '#60a5fa',
    shade: '#111d33',
    gloss: '#e8f3ff',
    glow: 'rgba(96, 165, 250, 0.4)',
    trail: 'rgba(96, 165, 250, 0.3)',
  },
  L: {
    fill: '#fb923c',
    shade: '#351d0f',
    gloss: '#fff0df',
    glow: 'rgba(251, 146, 60, 0.38)',
    trail: 'rgba(251, 146, 60, 0.3)',
  },
};

export const CONTROL_HINTS = [
  { label: 'Gauche', value: 'Flèche gauche' },
  { label: 'Droite', value: 'Flèche droite' },
  { label: 'Chute rapide', value: 'Flèche bas' },
  { label: 'Rotation', value: 'Flèche haut' },
  { label: 'Hard drop', value: 'Espace' },
  { label: 'Pause', value: 'P' },
];
