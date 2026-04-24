const SETTINGS_KEY = 'neon-stack-settings';
const BEST_SCORE_KEY = 'neon-stack-best-score';

function clampSpeedPower(value) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return 3;
  }

  return Math.min(5, Math.max(1, Math.round(parsed)));
}

function normalizeSettings(defaultSettings, rawSettings = {}) {
  const settings = {
    ...defaultSettings,
    ...rawSettings,
  };

  return {
    ...settings,
    progressiveSpeed: Boolean(settings.progressiveSpeed),
    progressiveBlocksSpeed: Boolean(settings.progressiveBlocksSpeed),
    progressiveTimeSpeed: Boolean(settings.progressiveTimeSpeed),
    animations: Boolean(settings.animations),
    sound: Boolean(settings.sound),
    scoreSpeedPower: clampSpeedPower(settings.scoreSpeedPower),
    blocksSpeedPower: clampSpeedPower(settings.blocksSpeedPower),
    timeSpeedPower: clampSpeedPower(settings.timeSpeedPower),
  };
}

function isStorageAvailable() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadSettings(defaultSettings) {
  if (!isStorageAvailable()) {
    return normalizeSettings(defaultSettings);
  }

  try {
    const rawValue = window.localStorage.getItem(SETTINGS_KEY);

    if (!rawValue) {
      return normalizeSettings(defaultSettings);
    }

    return normalizeSettings(defaultSettings, JSON.parse(rawValue));
  } catch {
    return normalizeSettings(defaultSettings);
  }
}

export function saveSettings(settings) {
  if (!isStorageAvailable()) {
    return;
  }

  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadBestScore() {
  if (!isStorageAvailable()) {
    return 0;
  }

  const rawValue = Number(window.localStorage.getItem(BEST_SCORE_KEY));
  return Number.isFinite(rawValue) ? rawValue : 0;
}

export function saveBestScore(bestScore) {
  if (!isStorageAvailable()) {
    return;
  }

  window.localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
}
