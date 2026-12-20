import { createHash } from 'node:crypto';
import { test } from '@playwright/test';

// Temporary: captures the home in three languages, light and dark, at two widths.
for (const locale of ['es', 'en', 'pt']) {
  for (const scheme of ['light', 'dark'] as const) {
    for (const width of [1440, 390]) {
      const name = `home-${locale}-${scheme}-${width}`;
      test(`capture ${name}`, async ({ browser }, testInfo) => {
        const page = await browser.newPage({
          colorScheme: scheme,
          viewport: { width, height: 900 },
        });
        const errors: string[] = [];
        page.on('console', message => {
          if (message.type() === 'error') errors.push(message.text().slice(0, 200));
        });
        const response = await page.goto(`/${locale}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(1500);
        const facts = await page.evaluate(() => {
          const hero = document.querySelector('h1')!;
          const town = document.querySelector('nav ul li a svg')!;
          return {
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            h1Font: getComputedStyle(hero).fontFamily.slice(0, 60),
            heroGround: getComputedStyle(hero.closest('section')!).backgroundColor,
            fontsLoaded: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family),
            town: town ? town.getBoundingClientRect().width : 0,
            missing: /MISSING_MESSAGE|home\.|\{\w+\}/.test(document.querySelector('#main-content')!.textContent!),
            css: performance
              .getEntriesByType('resource')
              .filter(e => /\.css|garden\.svg|woff2/.test(e.name))
              .map(e => [e.name.split('/').pop(), (e as PerformanceResourceTiming).encodedBodySize]),
          };
        });
        await page.addStyleTag({ content: '[role="dialog"],[class*="cookie" i]{display:none!important}' });
        const shot = await page.screenshot({ fullPage: true, type: 'jpeg', quality: 62 });
        await testInfo.attach(name, { body: shot, contentType: 'image/jpeg' });
        console.log(
          `CAPTURE ${JSON.stringify({
            name,
            status: response?.status(),
            ...facts,
            errors: errors.slice(0, 3),
            sha1: createHash('sha1').update(shot).digest('hex'),
          })}`
        );
        await page.close();
      });
    }
  }
}
