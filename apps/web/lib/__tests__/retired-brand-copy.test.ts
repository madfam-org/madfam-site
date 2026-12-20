import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * A retired brand's offer must not outlive the brand: /solutions still listed
 * entertainment technology after the brand that sold it was retired (RFC 0107
 * MW-9). Reads every message bundle of every locale, and the README. It does
 * not read the legacy URL aliases, which name the old slug on purpose.
 */
const RETIRED_OFFERS =
  /showtech|tecnología de entretenimiento|entertainment technology|tecnologia de entretenimento/i;

const root = join(__dirname, '../../../..');
const translations = join(root, 'packages/i18n/src/translations');

const files = ['es', 'en', 'pt'].flatMap(locale =>
  readdirSync(join(translations, locale))
    .filter(name => name.endsWith('.json'))
    .map(name => join(translations, locale, name))
);

describe('no copy from a retired brand (MW-9)', () => {
  it('reads the bundles of three locales', () => {
    expect(files.length).toBeGreaterThan(30);
  });

  for (const file of [...files, join(root, 'README.md')]) {
    it(`${file.slice(root.length + 1)} names no retired offer`, () => {
      expect(readFileSync(file, 'utf8')).not.toMatch(RETIRED_OFFERS);
    });
  }
});
