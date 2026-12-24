// Boundary checkpoint (2026-12-24, madfam-site): public repo (Lane C). This file names
// repo paths and commands only; no hosts, credentials or identifiers.
// Policy: internal-devops/docs/repo-boundary-contract.md.
/**
 * The migrate Job must find its files in the image production runs.
 *
 * On an image without /app/migrate the Job does nothing and succeeds, so that a
 * rollback to an older image is not blocked. That makes a lost COPY silent, and
 * a silent missing step is why production had no tables until 2026-12-24.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = file => fs.readFileSync(path.join(repoRoot, file), 'utf8');

test('the image production runs carries the migrations', () => {
  const runner = read('apps/web/Dockerfile').split(/^FROM .* AS runner$/m)[1];
  assert.match(runner, /^WORKDIR \/app$/m);
  assert.match(runner, /^COPY --from=migrator \/app\/migrate \.\/migrate$/m);
});

test('every deploy runs them, from the image being deployed', () => {
  const kustomization = read('k8s/production/kustomization.yaml');
  const job = read('k8s/production/madfam-web-migrate-job.yaml');
  assert.match(kustomization, /^- madfam-web-migrate-job\.yaml$/m);
  assert.match(job, /argocd\.argoproj\.io\/hook: PreSync/);
  assert.match(job, /exec node \/app\/migrate\/migrate\.mjs/);
  const image = job.match(/image: (\S+):latest/)[1];
  assert.match(kustomization, new RegExp(`name: ${image.replaceAll('.', '\\.')}$`, 'm'));
});
