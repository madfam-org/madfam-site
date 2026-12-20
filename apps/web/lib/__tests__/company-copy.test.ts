import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { messages } from '@madfam-site/i18n';

/**
 * Rulings R60 and MW-3: /about carries the approved story, polyglot house and
 * values, and no mission or vision statement. Spanish is the source and every
 * string of it is pinned here; English and Portuguese must carry the same keys.
 */
const LOCALES = ['es', 'en', 'pt'] as const;

const APPROVED_ES = {
  story: {
    title: 'Lo que hacemos, en una frase',
    body: 'Construimos plataformas que se sostienen solas y se vuelven más útiles juntas. Las operamos nosotros, sobre infraestructura que controlamos, y publicamos el código siempre que podemos. La sede está en Cuernavaca, Morelos; el alcance es América Latina.',
  },
  house: {
    title: 'Una casa políglota',
    body: 'Nuestros productos tienen nombres en español, náhuatl, sánscrito, latín y persa. No es capricho: cada producto recibe el nombre que su esencia pide, y la casa, en conjunto, se niega a aplanar su gusto en un solo idioma.',
    glossary: {
      dhanam: '“riqueza” en sánscrito',
      tezca: '“espejo” en náhuatl',
      janua: '“puerta” en latín',
      cotiza: 'español, en imperativo',
    },
  },
  values: {
    title: 'En qué creemos',
    items: {
      giveBack: {
        title: 'Devolver más de lo que tomamos.',
        body: 'El nombre de la promesa del sitio es también la vara con la que medimos cada producto.',
      },
      truth: {
        title: 'La verdad como puerta de salida.',
        body: 'Ningún claim se publica si no lo podemos defender. Si algo es beta, dice beta.',
      },
      open: {
        title: 'Abierto por defecto.',
        body: 'Código público, formatos abiertos y salidas sin castigo: usa lo nuestro porque quieres, no porque no puedes irte.',
      },
      madeInMexico: {
        title: 'Hecho en México, sin asterisco.',
        body: 'Cumplimiento, idioma y contexto locales de primera clase, no como traducción tardía.',
      },
    },
  },
};

function keys(node: unknown, prefix = ''): string[] {
  if (!node || typeof node !== 'object') return [prefix];
  return Object.entries(node).flatMap(([key, value]) =>
    keys(value, prefix ? `${prefix}.${key}` : key)
  );
}

describe('company copy (R60, MW-3)', () => {
  it('es: every string is the approved one', () => {
    expect(messages.es.company).toEqual(APPROVED_ES);
  });

  for (const locale of LOCALES) {
    it(`${locale}: carries every company key and no mission or vision`, () => {
      expect(keys(messages[locale].company)).toEqual(keys(APPROVED_ES));
      for (const tree of [messages[locale].about, messages[locale].corporate]) {
        expect(tree).not.toHaveProperty('mission');
        expect(tree).not.toHaveProperty('vision');
      }
      expect(messages[locale].about).not.toHaveProperty('values');
    });
  }

  it('/about reads the company bundle, and search no longer promises the old page', () => {
    const app = join(__dirname, '../../app');
    const page = readFileSync(join(app, '[locale]/about/page.tsx'), 'utf8');
    expect(page).toContain("getTranslations('company')");
    expect(page).not.toMatch(/pillars\./);
    const search = readFileSync(join(app, 'api/search/route.ts'), 'utf8');
    expect(search).not.toMatch(/misión|our mission|missão/i);
  });
});
