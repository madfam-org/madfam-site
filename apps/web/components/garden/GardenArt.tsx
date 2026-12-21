import type { CSSProperties } from 'react';
import { TILE, TILE_STEP, type Piece } from './garden-geometry';

const SPRITE = '/images/garden.svg';

/** One drawing of the sprite. The drawings say nothing the text does not, so they are hidden. */
export function GardenPiece({
  id,
  size,
  className,
}: {
  id: Piece;
  size: { width: number; height: number };
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${size.width} ${size.height}`}
      className={className}
    >
      <use href={`${SPRITE}#${id}`} />
    </svg>
  );
}

export interface PlacedTile {
  id: Piece;
  /** Columns are 1.5 radii apart; a column's tiles are offset by half a radius per row. */
  column: number;
  row: number;
}

/**
 * Several tiles joined edge to edge into one piece of ground. Tiles further
 * back are drawn first, so the ones in front cover their sides.
 */
export function GardenTiles({ tiles, className }: { tiles: PlacedTile[]; className?: string }) {
  const columns = Math.max(...tiles.map(tile => tile.column));
  const rows = Math.max(...tiles.map(tile => tile.row));
  const width = TILE.width + columns * TILE_STEP.across;
  const height = TILE.height + rows * TILE_STEP.down;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${width} ${height}`}
      className={className}
    >
      {[...tiles]
        .sort((a, b) => a.row - b.row)
        .map(tile => (
          <use
            key={tile.id}
            href={`${SPRITE}#${tile.id}`}
            x={tile.column * TILE_STEP.across}
            y={tile.row * TILE_STEP.down}
            width={TILE.width}
            height={TILE.height}
          />
        ))}
    </svg>
  );
}

/**
 * Where something of the given size sits inside a frame, in percentages of the
 * frame. Custom properties, so that the stylesheet applies them only where the
 * frame is on the page.
 */
export function placeIn(
  frame: { width: number; height: number },
  box: { x: number; y: number; width: number; height: number }
): CSSProperties {
  const share = (part: number, whole: number) => `${((part / whole) * 100).toFixed(2)}%`;
  return {
    '--x': share(box.x, frame.width),
    '--y': share(box.y, frame.height),
    '--w': share(box.width, frame.width),
    '--h': share(box.height, frame.height),
  } as CSSProperties;
}
