import { test, expect, type Page } from '@playwright/test';

// The smoke run has no database and no analytics engine: the leads API is
// answered locally, and the counting script is stood in for by a recorder, so
// nothing is sent anywhere.
async function mockLeadsApi(page: Page): Promise<void> {
  await page.route('**/api/leads', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, leadId: 'e2e-lead' }),
    })
  );
}

async function fillRequiredFields(page: Page, name = 'Test User', email = 'test@example.com') {
  await page.fill('input[name="name"]', name);
  await page.fill('input[name="email"]', email);
  await page.selectOption('select[name="timeline"]', { index: 1 });
  await page.fill('input[name="region"]', 'CDMX');
  await page.fill('textarea[name="message"]', 'This is a test message for E2E testing');
}

test.describe('Lead Capture Flow', () => {
  test('should successfully submit a lead form', async ({ page }) => {
    await mockLeadsApi(page);
    await page.goto('/es/contact');

    await fillRequiredFields(page);
    await page.fill('input[name="company"]', 'Test Company');
    await page.fill('input[name="phone"]', '+525512345678');

    const request = page.waitForRequest('**/api/leads');
    await page.click('button[type="submit"]');
    expect((await request).postDataJSON()).toMatchObject({
      name: 'Test User',
      email: 'test@example.com',
    });

    await expect(page.locator('text=/gracias|thank you/i')).toBeVisible({ timeout: 10000 });
  });

  test('should show validation errors for invalid input', async ({ page }) => {
    await page.goto('/es/contact');

    await page.click('button[type="submit"]');
    await expect(page.locator('text=/requerido|required/i').first()).toBeVisible();

    await page.fill('input[name="email"]', 'invalid-email');
    await page.click('button[type="submit"]');
    await expect(page.locator('text=/email inválido|invalid email/i')).toBeVisible();
  });

  test('should track form interactions', async ({ page }) => {
    // Stand in for the counting script (window.umami) and record the named
    // steps the page sends it.
    await page.addInitScript(() => {
      const w = window as unknown as {
        __steps: Array<[string, Record<string, string> | undefined]>;
        umami: { track: (name: string, data?: Record<string, string>) => void };
      };
      w.__steps = [];
      w.umami = { track: (name, data) => void w.__steps.push([name, data]) };
    });
    await mockLeadsApi(page);

    await page.goto('/es/contact');
    await fillRequiredFields(page, 'Analytics Test', 'analytics@test.com');
    await page.click('button[type="submit"]');

    const steps = () =>
      page.evaluate(() =>
        (window as unknown as { __steps: Array<[string, unknown]> }).__steps.map(([name]) => name)
      );

    // Touching the form is «form started»; a stored lead is «lead sent». No
    // other name reaches the script.
    await expect.poll(steps, { timeout: 5000 }).toContain('lead_sent');
    const sent = await steps();
    expect(sent).toContain('form_started');
    expect(sent.filter(name => name === 'form_started')).toHaveLength(1);
    for (const name of sent) expect(['form_started', 'lead_sent']).toContain(name);
  });
});
