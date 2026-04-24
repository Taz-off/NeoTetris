import { PREVIEW_SIZE, PIECE_COLORS } from '../game/constants.js';
import { PIECES } from '../game/pieces.js';

export function NextPiecePreview({ type }) {
  const palette = type ? PIECE_COLORS[type] : null;
  const cells = type ? PIECES[type].rotations[0] : [];

  let normalized = [];

  if (cells.length > 0) {
    const xs = cells.map(([x]) => x);
    const ys = cells.map(([, y]) => y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const width = maxX - minX + 1;
    const height = maxY - minY + 1;
    const offsetX = Math.floor((PREVIEW_SIZE - width) / 2) - minX;
    const offsetY = Math.floor((PREVIEW_SIZE - height) / 2) - minY;

    normalized = cells.map(([x, y]) => ({
      x: x + offsetX,
      y: y + offsetY,
    }));
  }

  return (
    <div className="preview-grid">
      {Array.from({ length: PREVIEW_SIZE * PREVIEW_SIZE }, (_, index) => {
        const x = index % PREVIEW_SIZE;
        const y = Math.floor(index / PREVIEW_SIZE);
        const filled = normalized.some((cell) => cell.x === x && cell.y === y);

        return (
          <div
            key={index}
            className={[
              'preview-cell',
              filled ? 'preview-cell--filled' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={
              filled && palette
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
      })}
    </div>
  );
}
