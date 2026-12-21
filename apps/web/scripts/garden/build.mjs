// Boundary checkpoint (2026-12-20, madfam-site): writes a drawing. Public sink.
// Policy: internal-devops/docs/repo-boundary-contract.md.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PIECES } from '../../components/garden/garden-geometry.ts';
import { drawSprite } from './draw.mjs';

const target = fileURLToPath(new URL('../../public/images/garden.svg', import.meta.url));
writeFileSync(target, drawSprite());
console.log(`garden: wrote ${PIECES.length} drawings to public/images/garden.svg`);
