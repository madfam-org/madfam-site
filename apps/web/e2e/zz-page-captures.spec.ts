import { createHash } from 'node:crypto';
import { test } from '@playwright/test';

// Temporary: captures the changed pages in three languages for review.
const PAGES: [string, string][] = [
  ['home', ''],
  ['about', '/about'],
  ['products', '/products'],
  ['platforms', '/platforms'],
  ['ecosystem', '/ecosystem'],
  ['solutions', '/solutions'],
  ['accessibility', '/accessibility'],
  ['value-ladder', '/value-ladder'],
];

for (const [name, path] of PAGES) {
  for (const locale of ['es', 'en', 'pt']) {
    for (const [scheme, width] of [
      ['light', 1440],
      ['dark', 390],
    ] as const) {
      test(`capture ${name} ${locale} ${scheme} ${width}`, async ({ browser }, testInfo) => {
        const page = await browser.newPage({
          colorScheme: scheme,
          viewport: { width, height: 900 },
        });
        const errors: string[] = [];
        page.on('console', message => {
          if (message.type() === 'error') errors.push(message.text().slice(0, 160));
        });
        const response = await page.goto(`/${locale}${path}`, { waitUntil: 'networkidle' });
        const text = await page.locator('main').first().innerText();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        const h1 = await page.locator('h1').first().innerText();
        const h2 = await page.locator('main h2').allInnerTexts();
        const shot = await page.screenshot({ fullPage: true, type: 'jpeg', quality: 60 });
        await testInfo.attach(`${name}-${locale}-${scheme}`, {
          body: shot,
          contentType: 'image/jpeg',
        });
        console.log(
          `CAPTURE ${JSON.stringify({
            name,
            locale,
            scheme,
            width,
            status: response?.status(),
            h1,
            h2,
            overflow,
            missing: /MISSING_MESSAGE/.test(text),
            errors: errors.slice(0, 3),
            sha1: createHash('sha1').update(shot).digest('hex'),
          })}`
        );
        await page.close();
      });
    }
  }
}
