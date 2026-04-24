import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CLEAR_ANIMATION_MS,
  DEFAULT_SETTINGS,
  GAME_PHASES,
  HARD_DROP_EFFECT_MS,
  LOCK_DELAY_MS,
  SCORE_EVENT_MS,
} from './constants.js';
import {
  calculateDropDistance,
  calculateLineScore,
  clampSpeedPower,
  clearRows,
  createEmptyBoard,
  createHardDropEffect,
  createScoreEvent,
  findCompleteRows,
  getDropInterval,
  getGhostPiece,
  getHardDropPoints,
  getLevelFromLines,
  getLineLabel,
  getNextSpawn,
  getSoftDropPoints,
  hasCollision,
  isPieceGrounded,
  placePieceOnBoard,
  refillQueue,
  tryMove,
  tryRotate,
} from './engine.js';
import { audioManager } from '../services/audio.js';
import {
  loadBestScore,
  loadSettings,
  saveBestScore,
  saveSettings,
} from '../services/storage.js';

function createMenuState(settings = DEFAULT_SETTINGS) {
  return {
    phase: GAME_PHASES.MENU,
    board: createEmptyBoard(),
    active: null,
    queue: refillQueue([]),
    score: 0,
    blocksPlaced: 0,
    lines: 0,
    level: 1,
    dropInterval: getDropInterval({ score: 0, blocksPlaced: 0, elapsedMs: 0 }, settings),
    clearingRows: [],
    pendingClear: null,
    hardDropFx: null,
    scoreEvent: null,
  };
}

function createPlayingState(settings, nextPieceIdRef) {
  const board = createEmptyBoard();
  const { piece, queue } = getNextSpawn([], nextPieceIdRef.current);
  nextPieceIdRef.current += 1;

  return {
    phase: GAME_PHASES.PLAYING,
    board,
    active: piece,
    queue,
    score: 0,
    blocksPlaced: 0,
    lines: 0,
    level: 1,
    dropInterval: getDropInterval({ score: 0, blocksPlaced: 0, elapsedMs: 0 }, settings),
    clearingRows: [],
    pendingClear: null,
    hardDropFx: null,
    scoreEvent: null,
  };
}

export function useTetrisGame() {
  const [settings, setSettings] = useState(() => loadSettings(DEFAULT_SETTINGS));
  const [bestScore, setBestScore] = useState(() => loadBestScore());
  const [game, setGame] = useState(() => createMenuState(settings));

  const gameRef = useRef(game);
  const nextPieceIdRef = useRef(1);
  const lastFallAtRef = useRef(0);
  const touchDownAtRef = useRef(null);
  const clearResolveAtRef = useRef(null);
  const gameStartedAtRef = useRef(0);
  const pausedDurationRef = useRef(0);
  const pauseStartedAtRef = useRef(null);

  const getElapsedGameMs = (timestamp = performance.now()) => {
    if (!gameStartedAtRef.current) {
      return 0;
    }

    const pauseMs =
      pauseStartedAtRef.current === null
        ? pausedDurationRef.current
        : pausedDurationRef.current + timestamp - pauseStartedAtRef.current;

    return Math.max(0, timestamp - gameStartedAtRef.current - pauseMs);
  };

  const getCurrentDropInterval = (targetGame, timestamp = performance.now()) =>
    getDropInterval(
      {
        score: targetGame.score,
        blocksPlaced: targetGame.blocksPlaced,
        elapsedMs: getElapsedGameMs(timestamp),
      },
      settings,
    );

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    saveSettings(settings);
    setGame((currentGame) => ({
      ...currentGame,
      dropInterval: getCurrentDropInterval(currentGame),
    }));
  }, [settings]);

  useEffect(() => {
    if (game.score <= bestScore) {
      return;
    }

    setBestScore(game.score);
    saveBestScore(game.score);
  }, [bestScore, game.score]);

  useEffect(() => {
    if (!game.hardDropFx) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setGame((currentGame) =>
        currentGame.hardDropFx?.id === game.hardDropFx.id
          ? { ...currentGame, hardDropFx: null }
          : currentGame,
      );
    }, settings.animations ? HARD_DROP_EFFECT_MS : 0);

    return () => window.clearTimeout(timeoutId);
  }, [game.hardDropFx, settings.animations]);

  useEffect(() => {
    if (!game.scoreEvent) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setGame((currentGame) =>
        currentGame.scoreEvent?.id === game.scoreEvent.id
          ? { ...currentGame, scoreEvent: null }
          : currentGame,
      );
    }, SCORE_EVENT_MS);

    return () => window.clearTimeout(timeoutId);
  }, [game.scoreEvent]);

  const spawnIntoState = (baseState) => {
    const { piece, queue } = getNextSpawn(baseState.queue, nextPieceIdRef.current);
    nextPieceIdRef.current += 1;

    if (hasCollision(baseState.board, piece)) {
      return {
        ...baseState,
        active: null,
        queue,
        phase: GAME_PHASES.OVER,
      };
    }

    return {
      ...baseState,
      active: piece,
      queue,
      phase: GAME_PHASES.PLAYING,
    };
  };

  const finalizePendingClear = () => {
    let nextPhase = GAME_PHASES.PLAYING;

    setGame((currentGame) => {
      if (!currentGame.pendingClear) {
        return currentGame;
      }

      // La ligne est retiree apres l'animation afin de laisser le flash visible.
      const nextScore = currentGame.score + currentGame.pendingClear.scoreGain;
      const nextLines = currentGame.lines + currentGame.pendingClear.rows.length;

      let nextState = {
        ...currentGame,
        board: currentGame.pendingClear.boardAfterClear,
        clearingRows: [],
        pendingClear: null,
        score: nextScore,
        lines: nextLines,
        level: getLevelFromLines(nextLines),
        dropInterval: getDropInterval(
          {
            score: nextScore,
            blocksPlaced: currentGame.blocksPlaced,
            elapsedMs: getElapsedGameMs(),
          },
          settings,
        ),
        scoreEvent: createScoreEvent(
          currentGame.pendingClear.label,
          currentGame.pendingClear.scoreGain,
        ),
      };

      nextState = spawnIntoState(nextState);
      nextPhase = nextState.phase;

      return nextState;
    });

    lastFallAtRef.current = performance.now();
    touchDownAtRef.current = null;
    audioManager.play(nextPhase === GAME_PHASES.OVER ? 'gameOver' : 'spawn', settings.sound);
  };

  const lockCurrentPiece = (pieceToLock, extraPoints = 0, hardDropFx = null) => {
    const snapshot = gameRef.current;

    if (snapshot.phase !== GAME_PHASES.PLAYING || !snapshot.active) {
      return;
    }

    let soundToPlay = 'lock';

    setGame((currentGame) => {
      if (
        currentGame.phase !== GAME_PHASES.PLAYING ||
        !currentGame.active ||
        currentGame.active.id !== snapshot.active.id
      ) {
        return currentGame;
      }

      const lockedBoard = placePieceOnBoard(currentGame.board, pieceToLock);
      const completedRows = findCompleteRows(lockedBoard);
      const nextScore = currentGame.score + extraPoints;
      const nextBlocksPlaced = currentGame.blocksPlaced + 1;
      const withLockedPiece = {
        ...currentGame,
        board: lockedBoard,
        active: null,
        score: nextScore,
        blocksPlaced: nextBlocksPlaced,
        dropInterval: getDropInterval(
          {
            score: nextScore,
            blocksPlaced: nextBlocksPlaced,
            elapsedMs: getElapsedGameMs(),
          },
          settings,
        ),
        hardDropFx: hardDropFx ?? currentGame.hardDropFx,
      };

      if (completedRows.length > 0) {
        const scoreGain = calculateLineScore(completedRows.length, currentGame.level);
        const boardAfterClear = clearRows(lockedBoard, completedRows);

        clearResolveAtRef.current =
          performance.now() + (settings.animations ? CLEAR_ANIMATION_MS : 0);
        soundToPlay = 'lineClear';

        return {
          ...withLockedPiece,
          clearingRows: completedRows,
          pendingClear: {
            rows: completedRows,
            boardAfterClear,
            scoreGain,
            label: getLineLabel(completedRows.length),
          },
        };
      }

      const nextState = spawnIntoState(withLockedPiece);
      soundToPlay =
        nextState.phase === GAME_PHASES.OVER
          ? 'gameOver'
          : extraPoints
            ? 'hardDrop'
            : 'lock';

      return nextState;
    });

    lastFallAtRef.current = performance.now();
    touchDownAtRef.current = null;
    audioManager.play(soundToPlay, settings.sound);
  };

  const startGame = () => {
    const now = performance.now();

    gameStartedAtRef.current = now;
    pausedDurationRef.current = 0;
    pauseStartedAtRef.current = null;
    const nextState = createPlayingState(settings, nextPieceIdRef);
    setGame(nextState);
    gameRef.current = nextState;
    lastFallAtRef.current = now;
    touchDownAtRef.current = null;
    clearResolveAtRef.current = null;
    audioManager.play('start', settings.sound);
  };

  const restartGame = () => {
    startGame();
  };

  const togglePause = () => {
    setGame((currentGame) => {
      if (currentGame.phase === GAME_PHASES.PLAYING) {
        pauseStartedAtRef.current = performance.now();
        audioManager.play('pause', settings.sound);
        return { ...currentGame, phase: GAME_PHASES.PAUSED };
      }

      if (currentGame.phase === GAME_PHASES.PAUSED) {
        const now = performance.now();

        if (pauseStartedAtRef.current !== null) {
          pausedDurationRef.current += now - pauseStartedAtRef.current;
        }

        pauseStartedAtRef.current = null;
        lastFallAtRef.current = now;
        touchDownAtRef.current = null;
        return {
          ...currentGame,
          phase: GAME_PHASES.PLAYING,
          dropInterval: getCurrentDropInterval(currentGame, now),
        };
      }

      return currentGame;
    });
  };

  const moveHorizontal = (direction) => {
    let movedPiece = null;

    setGame((currentGame) => {
      if (
        currentGame.phase !== GAME_PHASES.PLAYING ||
        currentGame.pendingClear ||
        !currentGame.active
      ) {
        return currentGame;
      }

      const result = tryMove(currentGame.board, currentGame.active, direction, 0);

      if (!result.moved) {
        return currentGame;
      }

      movedPiece = result.piece;
      return {
        ...currentGame,
        active: result.piece,
      };
    });

    if (movedPiece) {
      touchDownAtRef.current = isPieceGrounded(gameRef.current.board, movedPiece)
        ? performance.now()
        : null;
    }
  };

  const rotatePiece = (direction = 1) => {
    let rotatedPiece = null;

    setGame((currentGame) => {
      if (
        currentGame.phase !== GAME_PHASES.PLAYING ||
        currentGame.pendingClear ||
        !currentGame.active
      ) {
        return currentGame;
      }

      const result = tryRotate(currentGame.board, currentGame.active, direction);

      if (!result.rotated) {
        return currentGame;
      }

      rotatedPiece = result.piece;
      return {
        ...currentGame,
        active: result.piece,
      };
    });

    if (rotatedPiece) {
      touchDownAtRef.current = isPieceGrounded(gameRef.current.board, rotatedPiece)
        ? performance.now()
        : null;
      audioManager.play('rotate', settings.sound);
    }
  };

  const softDrop = () => {
    let movedPiece = null;

    setGame((currentGame) => {
      if (
        currentGame.phase !== GAME_PHASES.PLAYING ||
        currentGame.pendingClear ||
        !currentGame.active
      ) {
        return currentGame;
      }

      const result = tryMove(currentGame.board, currentGame.active, 0, 1);

      if (!result.moved) {
        return currentGame;
      }

      movedPiece = result.piece;
      const nextScore = currentGame.score + getSoftDropPoints();

      return {
        ...currentGame,
        active: result.piece,
        score: nextScore,
        dropInterval: getDropInterval(
          {
            score: nextScore,
            blocksPlaced: currentGame.blocksPlaced,
            elapsedMs: getElapsedGameMs(),
          },
          settings,
        ),
      };
    });

    if (movedPiece) {
      lastFallAtRef.current = performance.now();
      touchDownAtRef.current = isPieceGrounded(gameRef.current.board, movedPiece)
        ? performance.now()
        : null;
    }
  };

  const hardDrop = () => {
    const snapshot = gameRef.current;

    if (
      snapshot.phase !== GAME_PHASES.PLAYING ||
      snapshot.pendingClear ||
      !snapshot.active
    ) {
      return;
    }

    const distance = calculateDropDistance(snapshot.board, snapshot.active);
    const droppedPiece = {
      ...snapshot.active,
      y: snapshot.active.y + distance,
    };
    const hardDropFx = settings.animations
      ? createHardDropEffect(snapshot.active, droppedPiece)
      : null;
    const points = getHardDropPoints(distance);

    lockCurrentPiece(droppedPiece, points, hardDropFx);
  };

  useEffect(() => {
    if (game.phase !== GAME_PHASES.PLAYING) {
      return undefined;
    }

    let frameId = null;

    const step = (timestamp) => {
      const currentGame = gameRef.current;

      if (currentGame.phase !== GAME_PHASES.PLAYING) {
        return;
      }

      if (currentGame.pendingClear) {
        if (!clearResolveAtRef.current || timestamp >= clearResolveAtRef.current) {
          clearResolveAtRef.current = null;
          finalizePendingClear();
        }

        frameId = window.requestAnimationFrame(step);
        return;
      }

      if (!currentGame.active) {
        frameId = window.requestAnimationFrame(step);
        return;
      }

      const grounded = isPieceGrounded(currentGame.board, currentGame.active);

      if (grounded) {
        touchDownAtRef.current ??= timestamp;

        if (timestamp - touchDownAtRef.current >= LOCK_DELAY_MS) {
          lockCurrentPiece(currentGame.active);
          frameId = window.requestAnimationFrame(step);
          return;
        }
      } else {
        touchDownAtRef.current = null;
      }

      const nextDropInterval = getCurrentDropInterval(currentGame, timestamp);

      if (nextDropInterval !== currentGame.dropInterval) {
        setGame((state) =>
          state.phase === GAME_PHASES.PLAYING
            ? {
                ...state,
                dropInterval: getCurrentDropInterval(state, timestamp),
              }
            : state,
        );
      }

      // La gravite est geree dans une boucle frame-based pour garder un lock delay stable.
      if (timestamp - lastFallAtRef.current >= nextDropInterval) {
        const result = tryMove(currentGame.board, currentGame.active, 0, 1);

        if (result.moved) {
          setGame((state) => {
            if (
              state.phase !== GAME_PHASES.PLAYING ||
              state.pendingClear ||
              !state.active ||
              state.active.id !== currentGame.active.id
            ) {
              return state;
            }

            return {
              ...state,
              active: result.piece,
            };
          });

          touchDownAtRef.current = isPieceGrounded(currentGame.board, result.piece)
            ? timestamp
            : null;
        } else {
          touchDownAtRef.current ??= timestamp;
        }

        lastFallAtRef.current = timestamp;
      }

      frameId = window.requestAnimationFrame(step);
    };

    lastFallAtRef.current = performance.now();
    frameId = window.requestAnimationFrame(step);

    return () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [game.phase, settings]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key.toLowerCase();
      const prevents = new Set(['arrowleft', 'arrowright', 'arrowdown', 'arrowup', ' ', 'p']);

      if (prevents.has(key) || prevents.has(event.key)) {
        event.preventDefault();
      }

      if (gameRef.current.phase === GAME_PHASES.MENU) {
        if (event.key === 'Enter' || event.key === ' ') {
          startGame();
        }
        return;
      }

      if (event.key === 'p' || event.key === 'P') {
        togglePause();
        return;
      }

      if (gameRef.current.phase !== GAME_PHASES.PLAYING) {
        if (gameRef.current.phase === GAME_PHASES.OVER && key === 'r') {
          restartGame();
        }
        return;
      }

      switch (event.key) {
        case 'ArrowLeft':
          moveHorizontal(-1);
          break;
        case 'ArrowRight':
          moveHorizontal(1);
          break;
        case 'ArrowDown':
          softDrop();
          break;
        case 'ArrowUp':
        case 'x':
        case 'X':
          rotatePiece(1);
          break;
        case 'z':
        case 'Z':
          rotatePiece(-1);
          break;
        case ' ':
          hardDrop();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const ghostPiece = useMemo(
    () => getGhostPiece(game.board, game.active),
    [game.active, game.board],
  );

  const nextPieceType = game.queue[0] ?? null;

  const updateSetting = (key, value) => {
    setSettings((currentSettings) => ({
      ...currentSettings,
      [key]: key.endsWith('Power') ? clampSpeedPower(value) : value,
    }));
  };

  return {
    game,
    settings,
    bestScore,
    ghostPiece,
    nextPieceType,
    actions: {
      startGame,
      restartGame,
      togglePause,
      moveHorizontal,
      rotatePiece,
      softDrop,
      hardDrop,
      updateSetting,
    },
  };
}
