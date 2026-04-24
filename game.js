'use strict';

(function () {
  var BOARD_WIDTH = 10;
  var BOARD_HEIGHT = 20;
  var PREVIEW_SIZE = 4;

  var GAME_PHASES = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    OVER: 'over'
  };

  var DEFAULT_SETTINGS = {
    progressiveSpeed: true,
    scoreSpeedPower: 3,
    progressiveBlocksSpeed: false,
    blocksSpeedPower: 3,
    progressiveTimeSpeed: false,
    timeSpeedPower: 3,
    animations: true,
    haptics: true,
    sound: true
  };

  var SPEED_CONFIG = {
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
      5: 0.85
    }
  };

  var LOCK_DELAY_MS = 450;
  var CLEAR_ANIMATION_MS = 260;
  var HARD_DROP_EFFECT_MS = 220;
  var SCORE_EVENT_MS = 950;
  var SOFT_DROP_SCORE = 1;
  var HARD_DROP_SCORE = 2;
  var LINE_SCORE_TABLE = [0, 100, 300, 500, 800];
  var SETTINGS_KEY = 'neon-stack-settings';
  var BEST_SCORE_KEY = 'neon-stack-best-score';

  var PIECE_COLORS = {
    I: {
      fill: '#67e8f9',
      shade: '#0f172a',
      gloss: '#dffcff',
      glow: 'rgba(103, 232, 249, 0.42)',
      trail: 'rgba(103, 232, 249, 0.34)'
    },
    O: {
      fill: '#facc15',
      shade: '#1f2937',
      gloss: '#fff7c2',
      glow: 'rgba(250, 204, 21, 0.4)',
      trail: 'rgba(250, 204, 21, 0.32)'
    },
    T: {
      fill: '#c084fc',
      shade: '#1f1733',
      gloss: '#f6e9ff',
      glow: 'rgba(192, 132, 252, 0.4)',
      trail: 'rgba(192, 132, 252, 0.3)'
    },
    S: {
      fill: '#4ade80',
      shade: '#10261a',
      gloss: '#e9fff1',
      glow: 'rgba(74, 222, 128, 0.38)',
      trail: 'rgba(74, 222, 128, 0.3)'
    },
    Z: {
      fill: '#fb7185',
      shade: '#32141c',
      gloss: '#ffe4ea',
      glow: 'rgba(251, 113, 133, 0.4)',
      trail: 'rgba(251, 113, 133, 0.3)'
    },
    J: {
      fill: '#60a5fa',
      shade: '#111d33',
      gloss: '#e8f3ff',
      glow: 'rgba(96, 165, 250, 0.4)',
      trail: 'rgba(96, 165, 250, 0.3)'
    },
    L: {
      fill: '#fb923c',
      shade: '#351d0f',
      gloss: '#fff0df',
      glow: 'rgba(251, 146, 60, 0.38)',
      trail: 'rgba(251, 146, 60, 0.3)'
    }
  };

  var PIECE_ORDER = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

  var PIECES = {
    I: {
      kickKey: 'I',
      spawn: { x: 3, y: -1 },
      rotations: [
        [[0, 1], [1, 1], [2, 1], [3, 1]],
        [[2, 0], [2, 1], [2, 2], [2, 3]],
        [[0, 2], [1, 2], [2, 2], [3, 2]],
        [[1, 0], [1, 1], [1, 2], [1, 3]]
      ]
    },
    O: {
      kickKey: 'O',
      spawn: { x: 3, y: -1 },
      rotations: [
        [[1, 0], [2, 0], [1, 1], [2, 1]],
        [[1, 0], [2, 0], [1, 1], [2, 1]],
        [[1, 0], [2, 0], [1, 1], [2, 1]],
        [[1, 0], [2, 0], [1, 1], [2, 1]]
      ]
    },
    T: {
      kickKey: 'JLSTZ',
      spawn: { x: 3, y: -1 },
      rotations: [
        [[1, 0], [0, 1], [1, 1], [2, 1]],
        [[1, 0], [1, 1], [2, 1], [1, 2]],
        [[0, 1], [1, 1], [2, 1], [1, 2]],
        [[1, 0], [0, 1], [1, 1], [1, 2]]
      ]
    },
    S: {
      kickKey: 'JLSTZ',
      spawn: { x: 3, y: -1 },
      rotations: [
        [[1, 0], [2, 0], [0, 1], [1, 1]],
        [[1, 0], [1, 1], [2, 1], [2, 2]],
        [[1, 1], [2, 1], [0, 2], [1, 2]],
        [[0, 0], [0, 1], [1, 1], [1, 2]]
      ]
    },
    Z: {
      kickKey: 'JLSTZ',
      spawn: { x: 3, y: -1 },
      rotations: [
        [[0, 0], [1, 0], [1, 1], [2, 1]],
        [[2, 0], [1, 1], [2, 1], [1, 2]],
        [[0, 1], [1, 1], [1, 2], [2, 2]],
        [[1, 0], [0, 1], [1, 1], [0, 2]]
      ]
    },
    J: {
      kickKey: 'JLSTZ',
      spawn: { x: 3, y: -1 },
      rotations: [
        [[0, 0], [0, 1], [1, 1], [2, 1]],
        [[1, 0], [2, 0], [1, 1], [1, 2]],
        [[0, 1], [1, 1], [2, 1], [2, 2]],
        [[1, 0], [1, 1], [0, 2], [1, 2]]
      ]
    },
    L: {
      kickKey: 'JLSTZ',
      spawn: { x: 3, y: -1 },
      rotations: [
        [[2, 0], [0, 1], [1, 1], [2, 1]],
        [[1, 0], [1, 1], [1, 2], [2, 2]],
        [[0, 1], [1, 1], [2, 1], [0, 2]],
        [[0, 0], [1, 0], [1, 1], [1, 2]]
      ]
    }
  };

  var KICK_TABLES = {
    O: {
      '0>1': [[0, 0]],
      '1>2': [[0, 0]],
      '2>3': [[0, 0]],
      '3>0': [[0, 0]],
      '1>0': [[0, 0]],
      '2>1': [[0, 0]],
      '3>2': [[0, 0]],
      '0>3': [[0, 0]]
    },
    JLSTZ: {
      '0>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
      '1>0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
      '1>2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
      '2>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
      '2>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
      '3>2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
      '3>0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
      '0>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]]
    },
    I: {
      '0>1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
      '1>0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
      '1>2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
      '2>1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
      '2>3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
      '3>2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
      '3>0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
      '0>3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]]
    }
  };

  function createPiece(type, id) {
    var definition = PIECES[type];
    return {
      id: id || 0,
      type: type,
      rotation: 0,
      x: definition.spawn.x,
      y: definition.spawn.y
    };
  }

  function createShuffledBag() {
    var bag = PIECE_ORDER.slice();
    var index;

    for (index = bag.length - 1; index > 0; index -= 1) {
      var swapIndex = Math.floor(Math.random() * (index + 1));
      var current = bag[index];
      bag[index] = bag[swapIndex];
      bag[swapIndex] = current;
    }

    return bag;
  }

  function createEmptyBoard() {
    var board = [];
    var rowIndex;

    for (rowIndex = 0; rowIndex < BOARD_HEIGHT; rowIndex += 1) {
      board.push(new Array(BOARD_WIDTH).fill(null));
    }

    return board;
  }

  function cloneBoard(board) {
    return board.map(function (row) {
      return row.slice();
    });
  }

  function getPieceCells(piece) {
    return PIECES[piece.type].rotations[piece.rotation].map(function (offsets) {
      return {
        x: piece.x + offsets[0],
        y: piece.y + offsets[1],
        type: piece.type
      };
    });
  }

  function hasCollision(board, piece) {
    return getPieceCells(piece).some(function (cell) {
      if (cell.x < 0 || cell.x >= BOARD_WIDTH || cell.y >= BOARD_HEIGHT) {
        return true;
      }

      if (cell.y < 0) {
        return false;
      }

      return Boolean(board[cell.y][cell.x]);
    });
  }

  function tryMove(board, piece, deltaX, deltaY) {
    var movedPiece = {
      id: piece.id,
      type: piece.type,
      rotation: piece.rotation,
      x: piece.x + deltaX,
      y: piece.y + deltaY
    };

    if (hasCollision(board, movedPiece)) {
      return { moved: false, piece: piece };
    }

    return { moved: true, piece: movedPiece };
  }

  function tryRotate(board, piece, direction) {
    var from = piece.rotation;
    var to = (from + direction + 4) % 4;
    var table = KICK_TABLES[PIECES[piece.type].kickKey];
    var key = String(from) + '>' + String(to);
    var offsets = table[key] || [[0, 0]];
    var index;

    for (index = 0; index < offsets.length; index += 1) {
      var offset = offsets[index];
      var rotatedPiece = {
        id: piece.id,
        type: piece.type,
        rotation: to,
        x: piece.x + offset[0],
        y: piece.y + offset[1]
      };

      if (!hasCollision(board, rotatedPiece)) {
        return { rotated: true, piece: rotatedPiece };
      }
    }

    return { rotated: false, piece: piece };
  }

  function isPieceGrounded(board, piece) {
    return hasCollision(board, {
      id: piece.id,
      type: piece.type,
      rotation: piece.rotation,
      x: piece.x,
      y: piece.y + 1
    });
  }

  function placePieceOnBoard(board, piece) {
    var nextBoard = cloneBoard(board);

    getPieceCells(piece).forEach(function (cell) {
      if (cell.y < 0) {
        return;
      }

      nextBoard[cell.y][cell.x] = {
        type: cell.type,
        color: PIECE_COLORS[cell.type]
      };
    });

    return nextBoard;
  }

  function findCompleteRows(board) {
    var rows = [];

    board.forEach(function (row, rowIndex) {
      if (row.every(Boolean)) {
        rows.push(rowIndex);
      }
    });

    return rows;
  }

  function clearRows(board, rows) {
    if (!rows.length) {
      return board;
    }

    var rowSet = new Set(rows);
    var filteredRows = board.filter(function (_, rowIndex) {
      return !rowSet.has(rowIndex);
    });

    while (filteredRows.length < BOARD_HEIGHT) {
      filteredRows.unshift(new Array(BOARD_WIDTH).fill(null));
    }

    return filteredRows;
  }

  function calculateDropDistance(board, piece) {
    var distance = 0;

    while (!hasCollision(board, {
      id: piece.id,
      type: piece.type,
      rotation: piece.rotation,
      x: piece.x,
      y: piece.y + distance + 1
    })) {
      distance += 1;
    }

    return distance;
  }

  function getGhostPiece(board, piece) {
    if (!piece) {
      return null;
    }

    return {
      id: piece.id,
      type: piece.type,
      rotation: piece.rotation,
      x: piece.x,
      y: piece.y + calculateDropDistance(board, piece)
    };
  }

  function refillQueue(queue) {
    var nextQueue = queue.slice();

    while (nextQueue.length < 7) {
      nextQueue = nextQueue.concat(createShuffledBag());
    }

    return nextQueue;
  }

  function getNextSpawn(queue, pieceId) {
    var prepared = refillQueue(queue);
    var type = prepared[0];
    var rest = prepared.slice(1);

    return {
      piece: createPiece(type, pieceId),
      queue: refillQueue(rest)
    };
  }

  function calculateLineScore(linesCleared, level) {
    return LINE_SCORE_TABLE[linesCleared] * Math.max(level, 1);
  }

  function getLineLabel(linesCleared) {
    return ['Aucune', 'Simple', 'Double', 'Triple', 'Tetris'][linesCleared] || 'Combo';
  }

  function getLevelFromLines(lines) {
    return 1 + Math.floor(lines / 10);
  }

  function clampSpeedPower(value) {
    var parsed = Number(value);

    if (!Number.isFinite(parsed)) {
      return 3;
    }

    return Math.min(5, Math.max(1, Math.round(parsed)));
  }

  function normalizeSettings(rawSettings) {
    var settings = Object.assign({}, DEFAULT_SETTINGS, rawSettings || {});

    settings.progressiveSpeed = Boolean(settings.progressiveSpeed);
    settings.progressiveBlocksSpeed = Boolean(settings.progressiveBlocksSpeed);
    settings.progressiveTimeSpeed = Boolean(settings.progressiveTimeSpeed);
    settings.animations = Boolean(settings.animations);
    settings.haptics = Boolean(settings.haptics);
    settings.sound = Boolean(settings.sound);
    settings.scoreSpeedPower = clampSpeedPower(settings.scoreSpeedPower);
    settings.blocksSpeedPower = clampSpeedPower(settings.blocksSpeedPower);
    settings.timeSpeedPower = clampSpeedPower(settings.timeSpeedPower);

    return settings;
  }

  function getSpeedFactor(tier, power) {
    var multiplier = SPEED_CONFIG.powerMultipliers[clampSpeedPower(power)];
    return Math.pow(multiplier, Math.max(0, tier));
  }

  function getDropInterval(stats, settings) {
    var safeStats = stats || {};
    var safeSettings = normalizeSettings(settings);
    var interval = SPEED_CONFIG.baseInterval;

    // Chaque axe actif multiplie l'intervalle de base : plus il baisse, plus la chute accelere.
    if (safeSettings.progressiveSpeed) {
      interval *= getSpeedFactor(
        Math.floor((safeStats.score || 0) / SPEED_CONFIG.scoreStep),
        safeSettings.scoreSpeedPower
      );
    }

    if (safeSettings.progressiveBlocksSpeed) {
      interval *= getSpeedFactor(
        Math.floor((safeStats.blocksPlaced || 0) / SPEED_CONFIG.blocksStep),
        safeSettings.blocksSpeedPower
      );
    }

    if (safeSettings.progressiveTimeSpeed) {
      interval *= getSpeedFactor(
        Math.floor((safeStats.elapsedMs || 0) / SPEED_CONFIG.timeStepMs),
        safeSettings.timeSpeedPower
      );
    }

    // Les effets se combinent librement, puis le minimum protege le gameplay.
    return Math.max(SPEED_CONFIG.minInterval, Math.round(interval));
  }

  function hasDynamicSpeed(settings) {
    return Boolean(settings.progressiveSpeed || settings.progressiveBlocksSpeed || settings.progressiveTimeSpeed);
  }

  function createScoreEvent(label, points) {
    if (!points) {
      return null;
    }

    return {
      id: label + '-' + Date.now() + '-' + Math.random().toString(16).slice(2),
      label: label,
      points: points
    };
  }

  function createHardDropEffect(fromPiece, toPiece) {
    var distance = toPiece.y - fromPiece.y;

    if (distance <= 0) {
      return null;
    }

    return {
      id: 'drop-' + String(toPiece.id) + '-' + String(Date.now()),
      segments: getPieceCells(toPiece)
        .filter(function (cell) {
          return cell.y >= 0;
        })
        .map(function (cell) {
          return {
            x: cell.x,
            startY: Math.max(0, cell.y - distance),
            endY: cell.y,
            type: toPiece.type
          };
        })
    };
  }

  function getSoftDropPoints() {
    return SOFT_DROP_SCORE;
  }

  function getHardDropPoints(distance) {
    return distance * HARD_DROP_SCORE;
  }

  function isStorageAvailable() {
    try {
      return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
    } catch (error) {
      return false;
    }
  }

  function loadSettings() {
    if (!isStorageAvailable()) {
      return normalizeSettings();
    }

    try {
      var rawValue = window.localStorage.getItem(SETTINGS_KEY);
      if (!rawValue) {
        return normalizeSettings();
      }

      return normalizeSettings(JSON.parse(rawValue));
    } catch (error) {
      return normalizeSettings();
    }
  }

  function saveSettings(settings) {
    if (!isStorageAvailable()) {
      return;
    }

    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(normalizeSettings(settings)));
  }

  function loadBestScore() {
    if (!isStorageAvailable()) {
      return 0;
    }

    var rawValue = Number(window.localStorage.getItem(BEST_SCORE_KEY));
    return Number.isFinite(rawValue) ? rawValue : 0;
  }

  function saveBestScore(bestScore) {
    if (!isStorageAvailable()) {
      return;
    }

    window.localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
  }

  function formatScore(value) {
    return new Intl.NumberFormat('fr-FR').format(value);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildBlockStyle(cell, palette) {
    return [
      'left:' + String(cell.x * 10) + '%',
      'top:' + String(cell.y * 5) + '%',
      '--block-fill:' + palette.fill,
      '--block-gloss:' + palette.gloss,
      '--block-glow:' + palette.glow
    ].join(';');
  }

  function ArcadeAudio() {
    this.context = null;
  }

  ArcadeAudio.prototype.getContext = function () {
    var AudioContextClass;

    if (typeof window === 'undefined') {
      return null;
    }

    if (!this.context) {
      AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        return null;
      }

      this.context = new AudioContextClass();
    }

    if (this.context.state === 'suspended') {
      this.context.resume()['catch'](function () {});
    }

    return this.context;
  };

  ArcadeAudio.prototype.playTone = function (frequency, duration, type, volume, delay) {
    var context = this.getContext();
    var oscillator;
    var gainNode;
    var startAt;
    var stopAt;

    if (!context) {
      return;
    }

    oscillator = context.createOscillator();
    gainNode = context.createGain();
    startAt = context.currentTime + delay;
    stopAt = startAt + duration;

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startAt);
    gainNode.gain.setValueAtTime(0.0001, startAt);
    gainNode.gain.linearRampToValueAtTime(volume, startAt + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, stopAt);

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(stopAt);
  };

  ArcadeAudio.prototype.play = function (eventName, enabled) {
    var patterns;

    if (!enabled) {
      return;
    }

    patterns = {
      start: [
        [392, 0.08, 'triangle', 0.028, 0],
        [523, 0.1, 'triangle', 0.03, 0.08]
      ],
      rotate: [[660, 0.05, 'square', 0.018, 0]],
      lineClear: [
        [440, 0.07, 'triangle', 0.026, 0],
        [660, 0.07, 'triangle', 0.026, 0.05],
        [880, 0.1, 'triangle', 0.026, 0.1]
      ],
      hardDrop: [
        [220, 0.05, 'sawtooth', 0.03, 0],
        [164, 0.08, 'triangle', 0.03, 0.02]
      ],
      lock: [[330, 0.045, 'square', 0.014, 0]],
      spawn: [[550, 0.04, 'triangle', 0.014, 0]],
      pause: [[280, 0.08, 'triangle', 0.02, 0]],
      gameOver: [
        [392, 0.09, 'sawtooth', 0.03, 0],
        [293, 0.09, 'sawtooth', 0.03, 0.08],
        [196, 0.14, 'sawtooth', 0.03, 0.16]
      ]
    };

    (patterns[eventName] || []).forEach(
      function (note) {
        this.playTone(note[0], note[1], note[2], note[3], note[4]);
      }.bind(this)
    );
  };

  function TetrisGame() {
    this.elements = this.collectElements();
    this.settings = loadSettings();
    this.bestScore = loadBestScore();
    this.audio = new ArcadeAudio();
    this.nextPieceId = 1;
    this.frameId = null;
    this.lastFallAt = 0;
    this.touchDownAt = null;
    this.clearResolveAt = null;
    this.gameStartedAt = 0;
    this.pausedDuration = 0;
    this.pauseStartedAt = null;
    this.touchStart = null;
    this.scoreEventTimeout = null;
    this.hardDropFxTimeout = null;
    this.stepBound = this.step.bind(this);
    this.state = this.createMenuState();

    this.buildBoardGrid();
    this.buildPreviewGrid();
    this.bindEvents();
    this.applySettingsToInputs();
    this.render();
  }

  TetrisGame.prototype.collectElements = function () {
    return {
      boardGrid: document.getElementById('board-grid'),
      boardFrame: document.querySelector('.board-frame'),
      ghostLayer: document.getElementById('ghost-layer'),
      effectLayer: document.getElementById('effect-layer'),
      activeLayer: document.getElementById('active-layer'),
      previewGrid: document.getElementById('preview-grid'),
      overlay: document.getElementById('overlay'),
      overlayTitle: document.getElementById('overlay-title'),
      overlayText: document.getElementById('overlay-text'),
      overlayPrimary: document.getElementById('overlay-primary'),
      overlaySecondary: document.getElementById('overlay-secondary'),
      overlayStats: document.getElementById('overlay-stats'),
      overlayBestScore: document.getElementById('overlay-best-score'),
      overlayLines: document.getElementById('overlay-lines'),
      playButton: document.getElementById('play-button'),
      restartButton: document.getElementById('restart-button'),
      settingsButton: document.getElementById('settings-button'),
      closeSettingsButton: document.getElementById('close-settings-button'),
      settingsPanel: document.getElementById('settings-panel'),
      settingProgressiveSpeed: document.getElementById('setting-progressive-speed'),
      settingScoreSpeedPower: document.getElementById('setting-score-speed-power'),
      settingScoreSpeedPowerValue: document.getElementById('setting-score-speed-power-value'),
      settingProgressiveBlocksSpeed: document.getElementById('setting-progressive-blocks-speed'),
      settingBlocksSpeedPower: document.getElementById('setting-blocks-speed-power'),
      settingBlocksSpeedPowerValue: document.getElementById('setting-blocks-speed-power-value'),
      settingProgressiveTimeSpeed: document.getElementById('setting-progressive-time-speed'),
      settingTimeSpeedPower: document.getElementById('setting-time-speed-power'),
      settingTimeSpeedPowerValue: document.getElementById('setting-time-speed-power-value'),
      settingAnimations: document.getElementById('setting-animations'),
      settingHaptics: document.getElementById('setting-haptics'),
      settingSound: document.getElementById('setting-sound'),
      resetRecordButton: document.getElementById('reset-record-button'),
      mobileRotateButton: document.getElementById('mobile-rotate-button'),
      mobileDropButton: document.getElementById('mobile-drop-button'),
      scoreValue: document.getElementById('score-value'),
      bestScoreValue: document.getElementById('best-score-value'),
      linesValue: document.getElementById('lines-value'),
      levelValue: document.getElementById('level-value'),
      nextPieceLabel: document.getElementById('next-piece-label'),
      speedModeLabel: document.getElementById('speed-mode-label'),
      intervalValue: document.getElementById('interval-value'),
      scoreBadge: document.getElementById('score-badge')
    };
  };

  TetrisGame.prototype.buildBoardGrid = function () {
    var fragment = document.createDocumentFragment();
    var index;

    this.boardCells = [];

    for (index = 0; index < BOARD_WIDTH * BOARD_HEIGHT; index += 1) {
      var cell = document.createElement('div');
      cell.className = 'board-cell';
      this.boardCells.push(cell);
      fragment.appendChild(cell);
    }

    this.elements.boardGrid.innerHTML = '';
    this.elements.boardGrid.appendChild(fragment);
  };

  TetrisGame.prototype.buildPreviewGrid = function () {
    var fragment = document.createDocumentFragment();
    var index;

    this.previewCells = [];

    for (index = 0; index < PREVIEW_SIZE * PREVIEW_SIZE; index += 1) {
      var cell = document.createElement('div');
      cell.className = 'preview-cell';
      this.previewCells.push(cell);
      fragment.appendChild(cell);
    }

    this.elements.previewGrid.innerHTML = '';
    this.elements.previewGrid.appendChild(fragment);
  };

  TetrisGame.prototype.createMenuState = function () {
    return {
      phase: GAME_PHASES.MENU,
      board: createEmptyBoard(),
      active: null,
      queue: refillQueue([]),
      score: 0,
      blocksPlaced: 0,
      lines: 0,
      level: 1,
      dropInterval: getDropInterval({ score: 0, blocksPlaced: 0, elapsedMs: 0 }, this.settings),
      clearingRows: [],
      pendingClear: null,
      hardDropFx: null,
      scoreEvent: null
    };
  };

  TetrisGame.prototype.createPlayingState = function () {
    var spawn = getNextSpawn([], this.nextPieceId);
    this.nextPieceId += 1;

    return {
      phase: GAME_PHASES.PLAYING,
      board: createEmptyBoard(),
      active: spawn.piece,
      queue: spawn.queue,
      score: 0,
      blocksPlaced: 0,
      lines: 0,
      level: 1,
      dropInterval: getDropInterval({ score: 0, blocksPlaced: 0, elapsedMs: 0 }, this.settings),
      clearingRows: [],
      pendingClear: null,
      hardDropFx: null,
      scoreEvent: null
    };
  };

  TetrisGame.prototype.getElapsedGameMs = function (timestamp) {
    var now = typeof timestamp === 'number' ? timestamp : performance.now();
    var pausedTime = this.pausedDuration;

    if (!this.gameStartedAt) {
      return 0;
    }

    if (this.pauseStartedAt !== null) {
      pausedTime += now - this.pauseStartedAt;
    }

    return Math.max(0, now - this.gameStartedAt - pausedTime);
  };

  TetrisGame.prototype.refreshDropInterval = function (timestamp) {
    var nextInterval = getDropInterval({
      score: this.state.score,
      blocksPlaced: this.state.blocksPlaced,
      elapsedMs: this.getElapsedGameMs(timestamp)
    }, this.settings);

    if (this.state.dropInterval === nextInterval) {
      return false;
    }

    this.state.dropInterval = nextInterval;
    return true;
  };

  TetrisGame.prototype.applySettingsToInputs = function () {
    this.elements.settingProgressiveSpeed.checked = this.settings.progressiveSpeed;
    this.elements.settingScoreSpeedPower.value = String(this.settings.scoreSpeedPower);
    this.elements.settingScoreSpeedPower.disabled = !this.settings.progressiveSpeed;
    this.elements.settingScoreSpeedPowerValue.textContent = String(this.settings.scoreSpeedPower);
    this.elements.settingProgressiveBlocksSpeed.checked = this.settings.progressiveBlocksSpeed;
    this.elements.settingBlocksSpeedPower.value = String(this.settings.blocksSpeedPower);
    this.elements.settingBlocksSpeedPower.disabled = !this.settings.progressiveBlocksSpeed;
    this.elements.settingBlocksSpeedPowerValue.textContent = String(this.settings.blocksSpeedPower);
    this.elements.settingProgressiveTimeSpeed.checked = this.settings.progressiveTimeSpeed;
    this.elements.settingTimeSpeedPower.value = String(this.settings.timeSpeedPower);
    this.elements.settingTimeSpeedPower.disabled = !this.settings.progressiveTimeSpeed;
    this.elements.settingTimeSpeedPowerValue.textContent = String(this.settings.timeSpeedPower);
    this.elements.settingAnimations.checked = this.settings.animations;
    this.elements.settingHaptics.checked = this.settings.haptics;
    this.elements.settingSound.checked = this.settings.sound;
  };

  TetrisGame.prototype.bindEvents = function () {
    var self = this;

    this.elements.playButton.addEventListener('click', function () {
      if (self.state.phase === GAME_PHASES.PLAYING || self.state.phase === GAME_PHASES.PAUSED) {
        self.togglePause();
      } else {
        self.startGame();
      }
    });

    this.elements.restartButton.addEventListener('click', function () {
      self.restartGame();
    });

    this.elements.settingsButton.addEventListener('click', function () {
      self.toggleSettings();
    });

    this.elements.closeSettingsButton.addEventListener('click', function () {
      self.closeSettings();
    });

    this.elements.overlayPrimary.addEventListener('click', function () {
      if (self.state.phase === GAME_PHASES.PAUSED) {
        self.togglePause();
      } else if (self.state.phase === GAME_PHASES.OVER) {
        self.restartGame();
      } else {
        self.startGame();
      }
    });

    this.elements.overlaySecondary.addEventListener('click', function () {
      self.openSettings();
    });

    this.elements.settingProgressiveSpeed.addEventListener('change', function (event) {
      self.updateSetting('progressiveSpeed', event.target.checked);
    });

    this.elements.settingScoreSpeedPower.addEventListener('input', function (event) {
      self.updateSetting('scoreSpeedPower', clampSpeedPower(event.target.value));
    });

    this.elements.settingProgressiveBlocksSpeed.addEventListener('change', function (event) {
      self.updateSetting('progressiveBlocksSpeed', event.target.checked);
    });

    this.elements.settingBlocksSpeedPower.addEventListener('input', function (event) {
      self.updateSetting('blocksSpeedPower', clampSpeedPower(event.target.value));
    });

    this.elements.settingProgressiveTimeSpeed.addEventListener('change', function (event) {
      self.updateSetting('progressiveTimeSpeed', event.target.checked);
    });

    this.elements.settingTimeSpeedPower.addEventListener('input', function (event) {
      self.updateSetting('timeSpeedPower', clampSpeedPower(event.target.value));
    });

    this.elements.settingAnimations.addEventListener('change', function (event) {
      self.updateSetting('animations', event.target.checked);
    });

    this.elements.settingHaptics.addEventListener('change', function (event) {
      self.updateSetting('haptics', event.target.checked);
    });

    this.elements.settingSound.addEventListener('change', function (event) {
      self.updateSetting('sound', event.target.checked);
    });

    this.elements.resetRecordButton.addEventListener('click', function () {
      self.resetBestScore();
    });

    this.elements.mobileRotateButton.addEventListener('click', function () {
      self.rotatePiece(1);
    });

    this.elements.mobileDropButton.addEventListener('click', function () {
      self.hardDrop();
    });

    this.elements.boardFrame.addEventListener('pointerdown', function (event) {
      self.handlePointerDown(event);
    });

    this.elements.boardFrame.addEventListener('pointerup', function (event) {
      self.handlePointerUp(event);
    });

    this.elements.boardFrame.addEventListener('pointercancel', function () {
      self.touchStart = null;
    });

    window.addEventListener('keydown', function (event) {
      self.handleKeyDown(event);
    });
  };

  TetrisGame.prototype.openSettings = function () {
    this.elements.settingsPanel.classList.add('open');
  };

  TetrisGame.prototype.closeSettings = function () {
    this.elements.settingsPanel.classList.remove('open');
  };

  TetrisGame.prototype.toggleSettings = function () {
    this.elements.settingsPanel.classList.toggle('open');
  };

  TetrisGame.prototype.updateSetting = function (key, value) {
    this.settings[key] = value;
    this.settings = normalizeSettings(this.settings);
    saveSettings(this.settings);
    this.refreshDropInterval(performance.now());
    this.render();
  };

  TetrisGame.prototype.vibrate = function (duration) {
    if (!this.settings.haptics || !navigator.vibrate) {
      return;
    }

    navigator.vibrate(duration || 12);
  };

  TetrisGame.prototype.handlePointerDown = function (event) {
    event.preventDefault();
    this.touchStart = {
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId
    };

    if (this.elements.boardFrame.setPointerCapture) {
      this.elements.boardFrame.setPointerCapture(event.pointerId);
    }
  };

  TetrisGame.prototype.handlePointerUp = function (event) {
    var start = this.touchStart;
    var deltaX;
    var deltaY;
    var absX;
    var absY;
    var threshold = 24;

    event.preventDefault();
    this.touchStart = null;

    if (!start || start.id !== event.pointerId) {
      return;
    }

    deltaX = event.clientX - start.x;
    deltaY = event.clientY - start.y;
    absX = Math.abs(deltaX);
    absY = Math.abs(deltaY);

    if (Math.max(absX, absY) < threshold) {
      return;
    }

    if (absX > absY) {
      this.moveHorizontal(deltaX < 0 ? -1 : 1);
      return;
    }

    if (deltaY > 0) {
      this.softDrop();
    }
  };

  TetrisGame.prototype.handleKeyDown = function (event) {
    var key = event.key;
    var lowerKey = key.toLowerCase();
    var preventKeys = {
      ArrowLeft: true,
      ArrowRight: true,
      ArrowDown: true,
      ArrowUp: true,
      ' ': true,
      p: true,
      P: true
    };

    if (preventKeys[key] || preventKeys[lowerKey]) {
      event.preventDefault();
    }

    if (this.state.phase === GAME_PHASES.MENU) {
      if (key === 'Enter' || key === ' ') {
        this.startGame();
      }
      return;
    }

    if (key === 'p' || key === 'P') {
      this.togglePause();
      return;
    }

    if (this.state.phase !== GAME_PHASES.PLAYING) {
      if (this.state.phase === GAME_PHASES.OVER && (lowerKey === 'r' || key === 'Enter')) {
        this.restartGame();
      }
      return;
    }

    switch (key) {
      case 'ArrowLeft':
        this.moveHorizontal(-1);
        break;
      case 'ArrowRight':
        this.moveHorizontal(1);
        break;
      case 'ArrowDown':
        this.softDrop();
        break;
      case 'ArrowUp':
      case 'x':
      case 'X':
        this.rotatePiece(1);
        break;
      case 'z':
      case 'Z':
        this.rotatePiece(-1);
        break;
      case ' ':
        this.hardDrop();
        break;
      default:
        break;
    }
  };

  TetrisGame.prototype.startGame = function () {
    var now = performance.now();

    this.gameStartedAt = now;
    this.pausedDuration = 0;
    this.pauseStartedAt = null;
    this.state = this.createPlayingState();
    this.refreshDropInterval(now);
    this.lastFallAt = now;
    this.touchDownAt = null;
    this.clearResolveAt = null;
    this.setScoreEvent(null);
    this.setHardDropFx(null);
    this.audio.play('start', this.settings.sound);
    this.startLoop();
    this.render();
  };

  TetrisGame.prototype.restartGame = function () {
    this.startGame();
  };

  TetrisGame.prototype.togglePause = function () {
    if (this.state.phase === GAME_PHASES.PLAYING) {
      this.state.phase = GAME_PHASES.PAUSED;
      this.pauseStartedAt = performance.now();
      this.stopLoop();
      this.audio.play('pause', this.settings.sound);
      this.render();
      return;
    }

    if (this.state.phase === GAME_PHASES.PAUSED) {
      var now = performance.now();
      if (this.pauseStartedAt !== null) {
        this.pausedDuration += now - this.pauseStartedAt;
      }

      this.pauseStartedAt = null;
      this.state.phase = GAME_PHASES.PLAYING;
      this.refreshDropInterval(now);
      this.lastFallAt = now;
      this.touchDownAt = null;
      this.startLoop();
      this.render();
    }
  };

  TetrisGame.prototype.startLoop = function () {
    this.stopLoop();
    this.frameId = window.requestAnimationFrame(this.stepBound);
  };

  TetrisGame.prototype.stopLoop = function () {
    if (this.frameId) {
      window.cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  };

  TetrisGame.prototype.step = function (timestamp) {
    var intervalChanged;
    var didRender = false;

    if (this.state.phase !== GAME_PHASES.PLAYING) {
      this.frameId = null;
      return;
    }

    intervalChanged = this.refreshDropInterval(timestamp);

    if (this.state.pendingClear) {
      if (!this.clearResolveAt || timestamp >= this.clearResolveAt) {
        this.clearResolveAt = null;
        this.finalizePendingClear();
        didRender = true;
      }

      if (intervalChanged && !didRender) {
        this.render();
      }

      this.frameId = window.requestAnimationFrame(this.stepBound);
      return;
    }

    if (!this.state.active) {
      if (intervalChanged) {
        this.render();
      }

      this.frameId = window.requestAnimationFrame(this.stepBound);
      return;
    }

    if (isPieceGrounded(this.state.board, this.state.active)) {
      if (this.touchDownAt === null) {
        this.touchDownAt = timestamp;
      }

      if (timestamp - this.touchDownAt >= LOCK_DELAY_MS) {
        this.lockCurrentPiece(this.state.active, 0, null);
        this.frameId = window.requestAnimationFrame(this.stepBound);
        return;
      }
    } else {
      this.touchDownAt = null;
    }

    if (timestamp - this.lastFallAt >= this.state.dropInterval) {
      var result = tryMove(this.state.board, this.state.active, 0, 1);

      if (result.moved) {
        this.state.active = result.piece;
        this.touchDownAt = isPieceGrounded(this.state.board, result.piece) ? timestamp : null;
        this.render();
        didRender = true;
      } else if (this.touchDownAt === null) {
        this.touchDownAt = timestamp;
      }

      this.lastFallAt = timestamp;
    }

    if (intervalChanged && !didRender) {
      this.render();
    }

    this.frameId = window.requestAnimationFrame(this.stepBound);
  };

  TetrisGame.prototype.spawnNext = function () {
    var spawn = getNextSpawn(this.state.queue, this.nextPieceId);
    this.nextPieceId += 1;

    this.state.queue = spawn.queue;

    if (hasCollision(this.state.board, spawn.piece)) {
      this.state.active = null;
      this.state.phase = GAME_PHASES.OVER;
      this.stopLoop();
      return;
    }

    this.state.active = spawn.piece;
    this.state.phase = GAME_PHASES.PLAYING;
  };

  TetrisGame.prototype.updateBestScore = function () {
    if (this.state.score > this.bestScore) {
      this.bestScore = this.state.score;
      saveBestScore(this.bestScore);
    }
  };

  TetrisGame.prototype.resetBestScore = function () {
    this.bestScore = 0;
    saveBestScore(0);
    this.vibrate(12);
    this.render();
  };

  TetrisGame.prototype.setScoreEvent = function (eventData) {
    var self = this;

    this.state.scoreEvent = eventData;

    if (this.scoreEventTimeout) {
      window.clearTimeout(this.scoreEventTimeout);
      this.scoreEventTimeout = null;
    }

    if (eventData) {
      this.scoreEventTimeout = window.setTimeout(function () {
        self.state.scoreEvent = null;
        self.render();
      }, SCORE_EVENT_MS);
    }
  };

  TetrisGame.prototype.setHardDropFx = function (effectData) {
    var self = this;

    this.state.hardDropFx = effectData;

    if (this.hardDropFxTimeout) {
      window.clearTimeout(this.hardDropFxTimeout);
      this.hardDropFxTimeout = null;
    }

    if (effectData) {
      this.hardDropFxTimeout = window.setTimeout(function () {
        self.state.hardDropFx = null;
        self.render();
      }, this.settings.animations ? HARD_DROP_EFFECT_MS : 0);
    }
  };

  TetrisGame.prototype.moveHorizontal = function (direction) {
    var result;

    if (this.state.phase !== GAME_PHASES.PLAYING || this.state.pendingClear || !this.state.active) {
      return;
    }

    result = tryMove(this.state.board, this.state.active, direction, 0);
    if (!result.moved) {
      return;
    }

    this.state.active = result.piece;
    this.touchDownAt = isPieceGrounded(this.state.board, result.piece) ? performance.now() : null;
    this.vibrate(8);
    this.render();
  };

  TetrisGame.prototype.rotatePiece = function (direction) {
    var result;

    if (this.state.phase !== GAME_PHASES.PLAYING || this.state.pendingClear || !this.state.active) {
      return;
    }

    result = tryRotate(this.state.board, this.state.active, direction);
    if (!result.rotated) {
      return;
    }

    this.state.active = result.piece;
    this.touchDownAt = isPieceGrounded(this.state.board, result.piece) ? performance.now() : null;
    this.vibrate(10);
    this.audio.play('rotate', this.settings.sound);
    this.render();
  };

  TetrisGame.prototype.softDrop = function () {
    var result;

    if (this.state.phase !== GAME_PHASES.PLAYING || this.state.pendingClear || !this.state.active) {
      return;
    }

    result = tryMove(this.state.board, this.state.active, 0, 1);
    if (!result.moved) {
      return;
    }

    this.state.active = result.piece;
    this.state.score += getSoftDropPoints();
    this.refreshDropInterval(performance.now());
    this.updateBestScore();
    this.lastFallAt = performance.now();
    this.touchDownAt = isPieceGrounded(this.state.board, result.piece) ? performance.now() : null;
    this.vibrate(8);
    this.render();
  };

  TetrisGame.prototype.hardDrop = function () {
    var distance;
    var droppedPiece;
    var effectData;
    var points;

    if (this.state.phase !== GAME_PHASES.PLAYING || this.state.pendingClear || !this.state.active) {
      return;
    }

    distance = calculateDropDistance(this.state.board, this.state.active);
    droppedPiece = {
      id: this.state.active.id,
      type: this.state.active.type,
      rotation: this.state.active.rotation,
      x: this.state.active.x,
      y: this.state.active.y + distance
    };
    effectData = this.settings.animations ? createHardDropEffect(this.state.active, droppedPiece) : null;
    points = getHardDropPoints(distance);

    this.lockCurrentPiece(droppedPiece, points, effectData);
    this.vibrate(18);
  };

  TetrisGame.prototype.lockCurrentPiece = function (pieceToLock, extraPoints, hardDropEffect) {
    var lockedBoard;
    var completedRows;
    var scoreGain;
    var boardAfterClear;
    var audioEvent = 'lock';

    if (this.state.phase !== GAME_PHASES.PLAYING || !this.state.active) {
      return;
    }

    lockedBoard = placePieceOnBoard(this.state.board, pieceToLock);
    completedRows = findCompleteRows(lockedBoard);

    this.state.board = lockedBoard;
    this.state.active = null;
    this.state.score += extraPoints || 0;
    this.state.blocksPlaced += 1;
    this.refreshDropInterval(performance.now());
    this.updateBestScore();

    if (hardDropEffect) {
      this.setHardDropFx(hardDropEffect);
    }

    if (completedRows.length) {
      scoreGain = calculateLineScore(completedRows.length, this.state.level);
      boardAfterClear = clearRows(lockedBoard, completedRows);
      this.state.clearingRows = completedRows;
      this.state.pendingClear = {
        rows: completedRows,
        boardAfterClear: boardAfterClear,
        scoreGain: scoreGain,
        label: getLineLabel(completedRows.length)
      };
      audioEvent = 'lineClear';

      if (this.settings.animations) {
        this.clearResolveAt = performance.now() + CLEAR_ANIMATION_MS;
      } else {
        this.clearResolveAt = null;
        this.finalizePendingClear();
        return;
      }
    } else {
      this.state.clearingRows = [];
      this.state.pendingClear = null;
      this.spawnNext();
      if (this.state.phase === GAME_PHASES.OVER) {
        audioEvent = 'gameOver';
      } else if (extraPoints) {
        audioEvent = 'hardDrop';
      }
    }

    this.lastFallAt = performance.now();
    this.touchDownAt = null;
    this.audio.play(audioEvent, this.settings.sound);
    this.render();
  };

  TetrisGame.prototype.finalizePendingClear = function () {
    var pending;
    var nextPhaseAudio = 'spawn';

    if (!this.state.pendingClear) {
      return;
    }

    pending = this.state.pendingClear;
    this.state.board = pending.boardAfterClear;
    this.state.clearingRows = [];
    this.state.pendingClear = null;
    this.state.score += pending.scoreGain;
    this.state.lines += pending.rows.length;
    this.state.level = getLevelFromLines(this.state.lines);
    this.refreshDropInterval(performance.now());
    this.updateBestScore();
    this.setScoreEvent(createScoreEvent(pending.label, pending.scoreGain));
    this.spawnNext();

    if (this.state.phase === GAME_PHASES.OVER) {
      nextPhaseAudio = 'gameOver';
    }

    this.lastFallAt = performance.now();
    this.touchDownAt = null;
    this.audio.play(nextPhaseAudio, this.settings.sound);
    this.render();
  };

  TetrisGame.prototype.applyPalette = function (element, palette) {
    element.style.setProperty('--block-fill', palette.fill);
    element.style.setProperty('--block-gloss', palette.gloss);
    element.style.setProperty('--block-glow', palette.glow);
  };

  TetrisGame.prototype.clearPalette = function (element) {
    element.style.removeProperty('--block-fill');
    element.style.removeProperty('--block-gloss');
    element.style.removeProperty('--block-glow');
  };

  TetrisGame.prototype.renderBoard = function () {
    var self = this;

    this.state.board.forEach(function (row, rowIndex) {
      row.forEach(function (cell, cellIndex) {
        var gridIndex = rowIndex * BOARD_WIDTH + cellIndex;
        var element = self.boardCells[gridIndex];
        var className = 'board-cell';

        if (cell) {
          className += ' board-cell--filled';
          self.applyPalette(element, PIECE_COLORS[cell.type]);
        } else {
          self.clearPalette(element);
        }

        if (self.state.clearingRows.indexOf(rowIndex) !== -1) {
          className += ' board-cell--clearing';
        }

        element.className = className;
      });
    });
  };

  TetrisGame.prototype.renderPieces = function () {
    var ghostPiece = getGhostPiece(this.state.board, this.state.active);
    var activeHtml = '';
    var ghostHtml = '';
    var effectHtml = '';

    if (ghostPiece && this.state.active) {
      ghostHtml = getPieceCells(ghostPiece)
        .filter(function (cell) {
          return cell.y >= 0;
        })
        .map(function (cell) {
          var palette = PIECE_COLORS[ghostPiece.type];
          return '<div class="floating-block floating-block--ghost" style="' +
            buildBlockStyle(cell, palette) +
            '"></div>';
        })
        .join('');
    }

    if (this.state.active) {
      activeHtml = getPieceCells(this.state.active)
        .filter(function (cell) {
          return cell.y >= 0;
        })
        .map(
          function (cell) {
            var palette = PIECE_COLORS[this.state.active.type];
            var animatedClass = this.settings.animations ? ' floating-block--animated' : '';
            return '<div class="floating-block' + animatedClass + '" style="' +
              buildBlockStyle(cell, palette) +
              '"></div>';
          }.bind(this)
        )
        .join('');
    }

    if (this.state.hardDropFx) {
      effectHtml = this.state.hardDropFx.segments
        .map(function (segment) {
          return '<div class="drop-streak" style="left:' + String(segment.x * 10) +
            '%;top:' + String(segment.startY * 5) +
            '%;height:' + String((segment.endY - segment.startY + 1) * 5) +
            '%;--trail-color:' + PIECE_COLORS[segment.type].trail +
            ';"></div>';
        })
        .join('');
    }

    this.elements.ghostLayer.innerHTML = ghostHtml;
    this.elements.activeLayer.innerHTML = activeHtml;
    this.elements.effectLayer.innerHTML = effectHtml;
  };

  TetrisGame.prototype.renderPreview = function () {
    var type = this.state.queue[0] || null;
    var normalized = [];

    this.elements.nextPieceLabel.textContent = type || '--';

    if (type) {
      var cells = PIECES[type].rotations[0];
      var xs = cells.map(function (cell) { return cell[0]; });
      var ys = cells.map(function (cell) { return cell[1]; });
      var minX = Math.min.apply(Math, xs);
      var maxX = Math.max.apply(Math, xs);
      var minY = Math.min.apply(Math, ys);
      var maxY = Math.max.apply(Math, ys);
      var offsetX = Math.floor((PREVIEW_SIZE - (maxX - minX + 1)) / 2) - minX;
      var offsetY = Math.floor((PREVIEW_SIZE - (maxY - minY + 1)) / 2) - minY;

      normalized = cells.map(function (cell) {
        return {
          x: cell[0] + offsetX,
          y: cell[1] + offsetY
        };
      });
    }

    this.previewCells.forEach(
      function (cellElement, index) {
        var x = index % PREVIEW_SIZE;
        var y = Math.floor(index / PREVIEW_SIZE);
        var filled = normalized.some(function (cell) {
          return cell.x === x && cell.y === y;
        });

        cellElement.className = filled ? 'preview-cell preview-cell--filled' : 'preview-cell';

        if (filled && type) {
          this.applyPalette(cellElement, PIECE_COLORS[type]);
        } else {
          this.clearPalette(cellElement);
        }
      }.bind(this)
    );
  };

  TetrisGame.prototype.renderOverlay = function () {
    var title = '';
    var text = '';
    var primaryLabel = 'Jouer';

    if (this.state.phase === GAME_PHASES.PLAYING) {
      this.elements.overlay.classList.add('hidden');
      return;
    }

    this.elements.overlay.classList.remove('hidden');
    this.elements.overlayStats.classList.add('hidden');
    this.elements.overlaySecondary.textContent = 'Paramètres';
    this.elements.overlaySecondary.classList.remove('hidden');

    if (this.state.phase === GAME_PHASES.MENU) {
      title = 'Prêt à jouer';
      text = 'Glissez sur la grille pour déplacer la pièce. Rotate et Drop restent sous le pouce.';
      primaryLabel = 'Jouer';
    } else if (this.state.phase === GAME_PHASES.PAUSED) {
      title = 'Pause';
      text = 'La partie attend. Reprenez quand vous voulez.';
      primaryLabel = 'Reprendre';
    } else {
      title = 'Game over';
      text = 'Score final : ' + formatScore(this.state.score) + ' points.';
      primaryLabel = 'Rejouer';
      this.elements.overlayBestScore.textContent = formatScore(this.bestScore);
      this.elements.overlayLines.textContent = String(this.state.lines);
      this.elements.overlayStats.classList.remove('hidden');
    }

    this.elements.overlayTitle.textContent = title;
    this.elements.overlayText.textContent = text;
    this.elements.overlayPrimary.textContent = primaryLabel;
  };

  TetrisGame.prototype.renderHud = function () {
    var badgeText = 'Pret';

    this.elements.scoreValue.textContent = formatScore(this.state.score);
    this.elements.bestScoreValue.textContent = formatScore(this.bestScore);
    this.elements.linesValue.textContent = String(this.state.lines);
    this.elements.levelValue.textContent = String(this.state.level);
    this.elements.speedModeLabel.textContent = hasDynamicSpeed(this.settings) ? 'Dynamique' : 'Fixe';
    this.elements.intervalValue.textContent = String(this.state.dropInterval) + ' ms';

    if (this.state.scoreEvent) {
      badgeText = this.state.scoreEvent.label + ' +' + String(this.state.scoreEvent.points);
      this.elements.scoreBadge.className = 'score-badge score-badge--active';
    } else {
      this.elements.scoreBadge.className = 'score-badge';
      if (this.state.phase === GAME_PHASES.PAUSED) {
        badgeText = 'En pause';
      } else if (this.state.phase === GAME_PHASES.OVER) {
        badgeText = 'Partie terminee';
      }
    }

    this.elements.scoreBadge.textContent = badgeText;

    if (this.state.phase === GAME_PHASES.PLAYING) {
      this.elements.playButton.textContent = 'II';
    } else if (this.state.phase === GAME_PHASES.PAUSED) {
      this.elements.playButton.textContent = '\u25b6';
    } else {
      this.elements.playButton.textContent = '\u25b6';
    }
  };

  TetrisGame.prototype.render = function () {
    this.applySettingsToInputs();
    this.renderBoard();
    this.renderPieces();
    this.renderPreview();
    this.renderOverlay();
    this.renderHud();
  };

  document.addEventListener('DOMContentLoaded', function () {
    try {
      window.neonStackGame = new TetrisGame();
    } catch (error) {
      console.error(error);
      document.body.innerHTML =
        '<pre style="white-space:pre-wrap;padding:24px;color:#fff;background:#120c12;min-height:100vh;margin:0;">' +
        escapeHtml(error && error.stack ? error.stack : error) +
        '</pre>';
    }
  });

  document.addEventListener('dblclick', function (event) {
    event.preventDefault();
  }, { passive: false });

  document.addEventListener('gesturestart', function (event) {
    event.preventDefault();
  }, { passive: false });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function (error) {
        console.warn('Service worker non disponible:', error);
      });
    });
  }
})();
