import fs from 'node:fs';
import path from 'node:path';
import { messages } from '@madfam-site/i18n';
import { render, screen } from '@testing-library/react';
import { createTranslator } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import { TranslationList } from '../TranslationList';

const APP = path.resolve(__dirname, '../../app/[locale]');

/** Every list on the legal pages, read from the pages themselves. */
const LISTS = ['cookies', 'privacy', 'terms'].flatMap(page => {
  const source = fs.readFileSync(path.join(APP, page, 'page.tsx'), 'utf8');
  const namespace = source.match(/getTranslations\('(\w+)'\)/)?.[1] ?? '';
  return [...source.matchAll(/<TranslationList t=\{t\} translationKey="([^"]+)"/g)].map(
    ([, key]) => ({ page, namespace, key: key ?? '' })
  );
});

function translator(all: object, locale: string, namespace?: string) {
  const onError = vi.fn();
  const t = createTranslator({ locale, messages: all as never, namespace, onError } as never);
  return { t: t as never, onError };
}

function lookup(all: unknown, dotted: string): unknown {
  return dotted
    .split('.')
    .reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], all);
}

describe('TranslationList', () => {
  it('finds the lists of the three legal pages', () => {
    expect(new Set(LISTS.map(list => list.page))).toEqual(new Set(['cookies', 'privacy', 'terms']));
  });

  for (const locale of ['es', 'en', 'pt'] as const) {
    it.each(LISTS)(`shows $page: $key in ${locale}, and nothing after it`, list => {
      const written = lookup(messages[locale], `${list.namespace}.${list.key}`) as string[];
      expect(written.length).toBeGreaterThan(0);

      const { t, onError } = translator(messages[locale], locale, list.namespace);
      render(<TranslationList t={t} translationKey={list.key} />);

      expect(screen.getAllByRole('listitem').map(item => item.textContent)).toEqual(written);
      expect(onError).not.toHaveBeenCalled();
    });
  }

  it('shows a list of any length', () => {
    const names = Array.from({ length: 25 }, (_, i) => `Item ${i}`);
    const { t } = translator({ page: { names } }, 'en', 'page');
    render(<TranslationList t={t} translationKey="names" />);
    expect(screen.getAllByRole('listitem')).toHaveLength(25);
  });

  it('shows nothing for a list that does not exist', () => {
    const { t, onError } = translator({ page: { title: 'Page' } }, 'en', 'page');
    const { container } = render(<TranslationList t={t} translationKey="names" />);
    expect(container).toBeEmptyDOMElement();
    expect(onError).not.toHaveBeenCalled();
  });
});
