import { describe, expect, it } from 'vitest';
import { contactStep, isContactPath } from '../contact-step';

const ORIGIN = 'https://madfam.io';

describe('which clicks are «a contact button was pressed»', () => {
  it('is a link to the contact page, in each language', () => {
    for (const locale of ['es', 'en', 'pt']) {
      expect(contactStep(`/${locale}/contact`, ORIGIN, `/${locale}`)).toEqual({
        target: 'contact',
      });
    }
  });

  it('accepts the full address and a trailing slash', () => {
    expect(contactStep('https://madfam.io/es/contact/', ORIGIN, '/es/products')).toEqual({
      target: 'contact',
    });
  });

  it('carries the product the link names, and nothing else of the link', () => {
    expect(
      contactStep(
        '/es/contact?intent=build-with-madfam&product=karafiel&utm_source=x',
        ORIGIN,
        '/es'
      )
    ).toEqual({ target: 'contact', product: 'karafiel' });
  });

  it('leaves out a product that is not a slug', () => {
    for (const product of ['Karafiel ERP', 'a@b.co', '../x', 'x'.repeat(41), '']) {
      const href = `/es/contact?product=${encodeURIComponent(product)}`;
      expect(contactStep(href, ORIGIN, '/es')).toEqual({ target: 'contact' });
    }
  });

  it('is not any other link', () => {
    for (const href of [
      '/es/products',
      '/es/contact/gracias',
      '/es/c/alguien',
      '/contact',
      '#contact',
      'mailto:someone@example.com',
      'tel:+520000000000',
      'https://example.com/es/contact',
      'https://madfam.io.example.com/es/contact',
      'data:text/html,contact',
      'ftp://madfam.io/es/contact',
      '',
    ]) {
      expect(contactStep(href, ORIGIN, '/es'), href).toBeNull();
    }
  });

  it('is not a link to the contact page from the contact page', () => {
    expect(contactStep('/es/contact', ORIGIN, '/es/contact')).toBeNull();
    expect(contactStep('/en/contact', ORIGIN, '/es/contact/')).toBeNull();
  });

  it('survives an address that cannot be read', () => {
    expect(contactStep('http://[', ORIGIN, '/es')).toBeNull();
  });

  it('knows the contact path', () => {
    expect(isContactPath('/pt/contact')).toBe(true);
    expect(isContactPath('/pt/contact/')).toBe(true);
    expect(isContactPath('/pt')).toBe(false);
    expect(isContactPath('/')).toBe(false);
  });
});
