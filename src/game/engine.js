import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  HARD_DROP_SCORE,
  LINE_SCORE_TABLE,
  PIECE_COLORS,
  SOFT_DROP_SCORE,
  SPEED_CONFIG,
} from './constants.js';
import { createPiece, createShuffledBag, KICK_TABLES, PIECES } from './pieces.js';

export function createEmptyBoard() {
  return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null));
}

export function cloneBoard(board) {
  return board.map((row) => [...row]);
}

export function getPieceCells(piece) {
  return PIECES[piece.type].rotations[piece.rotation].map(([offsetX, offsetY]) => ({
    x: piece.x + offsetX,
    y: piece.y + offsetY,
    type: piece.type,
  }));
}

export function hasCollision(board, piece) {
  return getPieceCells(piece).some(({ x, y }) => {
    if (x < 0 || x >= BOARD_WIDTH || y >= BOARD_HEIGHT) {
      return true;
    }

    // Les pieces peuvent exister au-dessus du plateau pendant le spawn.
    if (y < 0) {
      return false;
    }

    return Boolean(board[y][x]);
  });
}

export function tryMove(board, piece, deltaX, deltaY) {
  const movedPiece = {
    ...piece,
    x: piece.x + deltaX,
    y: piece.y + deltaY,
  };

  if (hasCollision(board, movedPiece)) {
    return { moved: false, piece };
  }

  return { moved: true, piece: movedPiece };
}

export function tryRotate(board, piece, direction = 1) {
  const from = piece.rotation;
  const to = (from + direction + 4) % 4;
  const table = KICK_TABLES[PIECES[piece.type].kickKey];
  const key = `${from}>${to}`;
  const offsets = table[key] ?? [[0, 0]];

  for (const [offsetX, offsetY] of offsets) {
    const rotatedPiece = {
      ...piece,
      rotation: to,
      x: piece.x + offsetX,
      y: piece.y + offsetY,
    };

    if (!hasCollision(board, rotatedPiece)) {
      return { rotated: true, piece: rotatedPiece };
    }
  }

  return { rotated: false, piece };
}

export function isPieceGrounded(board, piece) {
  return hasCollision(board, { ...piece, y: piece.y + 1 });
}

export function placePieceOnBoard(board, piece) {
  const nextBoard = cloneBoard(board);

  getPieceCells(piece).forEach(({ x, y, type }) => {
    if (y < 0) {
      return;
    }

    nextBoard[y][x] = {
      type,
      color: PIECE_COLORS[type],
    };
  });

  return nextBoard;
}

export function findCompleteRows(board) {
  const completedRows = [];

  board.forEach((row, rowIndex) => {
    if (row.every(Boolean)) {
      completedRows.push(rowIndex);
    }
  });

  return completedRows;
}

export function clearRows(board, rows) {
  if (rows.length === 0) {
    return board;
  }

  const rowSet = new Set(rows);
  const filteredRows = board.filter((_, rowIndex) => !rowSet.has(rowIndex));

  while (filteredRows.length < BOARD_HEIGHT) {
    filteredRows.unshift(Array(BOARD_WIDTH).fill(null));
  }

  return filteredRows;
}

export function calculateDropDistance(board, piece) {
  let distance = 0;

  while (!hasCollision(board, { ...piece, y: piece.y + distance + 1 })) {
    distance += 1;
  }

  return distance;
}

export function getGhostPiece(board, piece) {
  if (!piece) {
    return null;
  }

  const distance = calculateDropDistance(board, piece);

  return {
    ...piece,
    y: piece.y + distance,
  };
}

export function refillQueue(queue) {
  const nextQueue = [...queue];

  while (nextQueue.length < 7) {
    nextQueue.push(...createShuffledBag());
  }

  return nextQueue;
}

export function getNextSpawn(queue, pieceId) {
  const preparedQueue = refillQueue(queue);
  const [type, ...rest] = preparedQueue;

  return {
    piece: createPiece(type, pieceId),
    queue: refillQueue(rest),
  };
}

export function calculateLineScore(linesCleared, level) {
  return LINE_SCORE_TABLE[linesCleared] * Math.max(level, 1);
}

export function getLineLabel(linesCleared) {
  if (linesCleared === 4) {
    return 'Tetris';
  }

  return ['Aucune', 'Simple', 'Double', 'Triple', 'Tetris'][linesCleared] ?? 'Combo';
}

export function getLevelFromLines(lines) {
  return 1 + Math.floor(lines / 10);
}

export function clampSpeedPower(value) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    return 3;
  }

  return Math.min(5, Math.max(1, Math.round(parsed)));
}

function getSpeedFactor(tier, power, config = SPEED_CONFIG) {
  const multiplier = config.powerMultipliers[clampSpeedPower(power)];
  return Math.pow(multiplier, Math.max(0, tier));
}

export function getDropInterval(stats, settings, config = SPEED_CONFIG) {
  const intervalStats = stats ?? {};
  let interval = config.baseInterval;

  // Chaque axe actif multiplie l'intervalle de base : plus il baisse, plus la chute accelere.
  if (settings.progressiveSpeed) {
    interval *= getSpeedFactor(
      Math.floor((intervalStats.score ?? 0) / config.scoreStep),
      settings.scoreSpeedPower,
      config,
    );
  }

  if (settings.progressiveBlocksSpeed) {
    interval *= getSpeedFactor(
      Math.floor((intervalStats.blocksPlaced ?? 0) / config.blocksStep),
      settings.blocksSpeedPower,
      config,
    );
  }

  if (settings.progressiveTimeSpeed) {
    interval *= getSpeedFactor(
      Math.floor((intervalStats.elapsedMs ?? 0) / config.timeStepMs),
      settings.timeSpeedPower,
      config,
    );
  }

  // Les effets se combinent librement, puis le minimum protege le gameplay.
  return Math.max(config.minInterval, Math.round(interval));
}

export function createScoreEvent(label, points) {
  if (!points) {
    return null;
  }

  return {
    id: `${label}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    label,
    points,
  };
}

export function createHardDropEffect(fromPiece, toPiece) {
  const distance = toPiece.y - fromPiece.y;

  if (distance <= 0) {
    return null;
  }

  // On projette chaque bloc final vers sa position de depart pour dessiner une trainée.
  const segments = getPieceCells(toPiece)
    .filter((cell) => cell.y >= 0)
    .map((cell) => ({
      x: cell.x,
      startY: Math.max(0, cell.y - distance),
      endY: cell.y,
      type: toPiece.type,
    }));

  return {
    id: `drop-${toPiece.id}-${Date.now()}`,
    segments,
  };
}

export function getSoftDropPoints() {
  return SOFT_DROP_SCORE;
}

export function getHardDropPoints(distance) {
  return distance * HARD_DROP_SCORE;
}
