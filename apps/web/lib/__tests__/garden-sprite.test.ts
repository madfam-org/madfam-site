import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { drawSprite } from '../../scripts/garden/draw.mjs';
import { PIECES } from '@/components/garden/garden-geometry';

const web = join(__dirname, '../..');
const sprite = readFileSync(join(web, 'public/images/garden.svg'), 'utf8');
const theme = readFileSync(join(web, 'components/garden/garden.css'), 'utf8');

describe('the garden drawings', () => {
  it('are the ones the code draws (run `pnpm garden` after changing it)', () => {
    expect(sprite).toBe(drawSprite());
  });

  it('hold one symbol for each piece, and no number that failed to compute', () => {
    const ids = [...sprite.matchAll(/<symbol id="([^"]+)"/g)].map(match => match[1]);
    expect(ids).toEqual([...PIECES]);
    expect(sprite).not.toMatch(/NaN|undefined|Infinity/);
  });

  it('use only colours that the theme defines by day and by night', () => {
    const used = new Set([...sprite.matchAll(/var\((--g-[\w-]+)\)/g)].map(match => match[1]));
    const [day = '', night = ''] = theme.split('@variant dark');
    for (const colour of used) {
      expect(day, `${colour} by day`).toContain(`${colour}:`);
      expect(night, `${colour} by night`).toContain(`${colour}:`);
    }
  });
});
