import { PIECE_COLORS } from '../game/constants.js';
import { getPieceCells } from '../game/engine.js';

function buildFloatingStyle(cell, palette) {
  return {
    left: `${cell.x * 10}%`,
    top: `${cell.y * 5}%`,
    '--block-fill': palette.fill,
    '--block-shade': palette.shade,
    '--block-gloss': palette.gloss,
    '--block-glow': palette.glow,
  };
}

export function Board({
  board,
  activePiece,
  ghostPiece,
  clearingRows,
  hardDropFx,
  animations,
}) {
  const activeCells = activePiece ? getPieceCells(activePiece).filter((cell) => cell.y >= 0) : [];
  const ghostCells =
    ghostPiece && activePiece
      ? getPieceCells(ghostPiece).filter((cell) => cell.y >= 0)
      : [];

  return (
    <div className="board-frame">
      <div className="board-grid">
        {board.map((row, rowIndex) =>
          row.map((cell, cellIndex) => {
            const palette = cell ? PIECE_COLORS[cell.type] : null;

            return (
              <div
                key={`${rowIndex}-${cellIndex}`}
                className={[
                  'board-cell',
                  cell ? 'board-cell--filled' : 'board-cell--empty',
                  clearingRows.includes(rowIndex) ? 'board-cell--clearing' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={
                  palette
                    ? {
                        '--block-fill': palette.fill,
                        '--block-shade': palette.shade,
                        '--block-gloss': palette.gloss,
                        '--block-glow': palette.glow,
                      }
                    : undefined
                }
              />
            );
          }),
        )}

        {ghostCells.map((cell, index) => {
          const palette = PIECE_COLORS[ghostPiece.type];

          return (
            <div
              key={`ghost-${ghostPiece.id}-${index}`}
              className="floating-block floating-block--ghost"
              style={buildFloatingStyle(cell, palette)}
            />
          );
        })}

        {hardDropFx?.segments.map((segment, index) => {
          const palette = PIECE_COLORS[segment.type];

          return (
            <div
              key={`${hardDropFx.id}-${index}`}
              className="drop-streak"
              style={{
                left: `${segment.x * 10}%`,
                top: `${segment.startY * 5}%`,
                height: `${(segment.endY - segment.startY + 1) * 5}%`,
                '--trail-color': palette.trail,
              }}
            />
          );
        })}

        {activeCells.map((cell, index) => {
          const palette = PIECE_COLORS[activePiece.type];

          return (
            <div
              key={`active-${activePiece.id}-${index}`}
              className={[
                'floating-block',
                animations ? 'floating-block--animated' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={buildFloatingStyle(cell, palette)}
            />
          );
        })}
      </div>
    </div>
  );
}
