/**
 * Sizes of the garden-block drawings, shared by the page that places them and
 * by the script that draws them (scripts/garden/draw.mjs).
 *
 * Every drawing is a flat-top hexagon tile in isometric view, so two tiles that
 * share an edge sit 1.5 radii apart across and half a radius apart down.
 */

/** A drawing of one house; it stands on (x, y). */
export const HOUSE = { width: 260, height: 330, x: 130, y: 280 } as const;

/** A drawing of one tile with something on it; the tile is centred on (x, y). */
export const TILE = { width: 320, height: 330, x: 160, y: 224, radius: 146 } as const;

/** How far apart the centres of two joined tiles are. */
export const TILE_STEP = { across: TILE.radius * 1.5, down: TILE.radius * 0.5 } as const;

const TOWN_RADIUS = 150;
const townSpot = (column: number, row: number) => ({
  x: 390 + column * TOWN_RADIUS * 1.5,
  y: 440 + row * TOWN_RADIUS,
});

/** The town of the hero: seven joined tiles and the point each thing stands on. */
export const TOWN = {
  width: 780,
  height: 716,
  radius: TOWN_RADIUS,
  north: townSpot(0, -1),
  northEast: townSpot(1, -0.5),
  northWest: townSpot(-1, -0.5),
  plaza: townSpot(0, 0),
  southEast: townSpot(1, 0.5),
  southWest: townSpot(-1, 0.5),
  south: townSpot(0, 1),
} as const;

/** Every drawing in public/images/garden.svg. */
export const PIECES = [
  'town-ground',
  'town-front',
  'tower',
  'workshop',
  'greenhouse',
  'kiosk',
  'tile-tower',
  'tile-workshop',
  'tile-greenhouse',
  'tile-kiosk',
  'tile-desk',
  'tile-market',
  'tile-gate',
  'tile-field',
  'tile-plaza',
  'tile-printer',
  'tile-mill',
  'tile-laser',
  'step-design',
  'step-quote',
  'step-compare',
  'step-charge',
  'step-make',
  'step-comply',
] as const;

export type Piece = (typeof PIECES)[number];
