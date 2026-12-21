import type { ReactNode } from 'react';
import { GardenPiece } from './GardenArt';
import g from './garden.module.css';
import { TILE, type Piece } from './garden-geometry';

export type Ground = 'sky' | 'paper' | 'gold' | 'meadow' | 'lilac' | 'forest';

/**
 * The head of a page: its title and what follows it, beside one tile of the
 * garden. The first section of every page but the home, whose head is the town.
 */
export function PageHead({
  ground,
  titleId,
  title,
  lead,
  tile,
  tileSign,
  tileSignHidden,
  children,
}: {
  ground: Ground;
  titleId: string;
  title: ReactNode;
  lead?: ReactNode;
  tile: Piece;
  /** A sign hung on the tile, as the houses of the town carry theirs. It is read out, after the head's text. */
  tileSign?: string;
  /** For a sign that repeats what the title already says, such as an error's number. */
  tileSignHidden?: boolean;
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby={titleId} className={g[ground]}>
      <div className={`${g.wrap} ${g.headGrid}`}>
        <div className={g.headText}>
          <h1 id={titleId} className={g.display}>
            {title}
          </h1>
          {lead && <p className={g.lead}>{lead}</p>}
          {children}
        </div>
        <div className={g.headArt}>
          <GardenPiece id={tile} size={TILE} className={g.headTile} />
          {tileSign && (
            <span aria-hidden={tileSignHidden || undefined} className={g.sign}>
              {tileSign}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
