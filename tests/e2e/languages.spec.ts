import { expect, test, type Page } from '@playwright/test';
import { ACTIVE, PANEL, openPanel, waitForApp } from './helpers.ts';
import { LOCALE_IDS } from '../../src/i18n/locale-id.ts';

/** Opens the app in a language, with the details of a passage in view. */
async function open(page: Page, query: string): Promise<void> {
  await page.goto(`./${query}`);
  await waitForApp(page);
  await openPanel(page);
}

const FILTERS = /வடிப்பான்கள்/;
const TRANSLATION = /மொழிபெயர்ப்பு/;

test.describe('reading in Tamil', () => {
  test('a link that names the language opens the app in it', async ({ page }) => {
    await open(page, '?lang=ta');
    await expect(page.locator(ACTIVE).getByRole('button', { name: FILTERS })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
  });

  test('a browser that asks for Tamil gets it, and its Bible, without being asked', async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: 'ta-IN' });
    const page = await context.newPage();
    await page.goto('./');
    await waitForApp(page);
    await expect(page.locator(ACTIVE).getByRole('button', { name: TRANSLATION })).toBeVisible();
    // The Tamil Bible most readers know comes with the Tamil interface.
    await expect(page.locator(ACTIVE).getByRole('button', { name: TRANSLATION })).toContainText(
      'BSI',
    );
    await context.close();
  });

  test('the verses are the Tamil text, under Tamil book names', async ({ page }) => {
    await open(page, '?lang=ta&ref=John.3.16');
    await expect(page.locator(PANEL).getByRole('heading', { name: 'யோவான் 3:16' })).toBeVisible();
    await expect(page.locator(PANEL)).toContainText('தம்முடைய ஒரேபேறான குமாரனை');
    await expect(page.locator(PANEL).getByText('ஆதியாகமம் 22:12').first()).toBeVisible();
  });

  test('a reference can be typed in Tamil, by name or by abbreviation', async ({ page }) => {
    await open(page, '?lang=ta');
    const search = page.locator(ACTIVE).getByRole('searchbox');
    await search.fill('ஆதியாகமம் 1:1');
    await search.press('Enter');
    await expect(page.locator(PANEL).getByRole('heading', { name: 'ஆதியாகமம் 1:1' })).toBeVisible();
    await search.fill('சங் 23');
    await search.press('Enter');
    await expect(page.locator(PANEL).getByRole('heading', { name: 'சங்கீதம் 23' })).toBeVisible();
  });

  test('a reference it cannot read says so in Tamil', async ({ page }) => {
    await open(page, '?lang=ta');
    const search = page.locator(ACTIVE).getByRole('searchbox');
    await search.fill('எசேக்கியா 4:4');
    await search.press('Enter');
    await expect(page.locator(ACTIVE).getByRole('alert')).toContainText('என்ற புத்தகம் இல்லை');
  });

  test('counts the verses in Tamil', async ({ page }) => {
    await open(page, '?lang=ta');
    await expect(page.getByText(/31,102 வசனங்கள்/)).toBeVisible();
  });

  test('the Hebrew words of a verse are named in Tamil', async ({ page }) => {
    await open(page, '?lang=ta&ref=Gen.1.1');
    await expect(
      page.locator(PANEL).getByRole('button', { name: /அதே எபிரெயச் சொல்/ }),
    ).toBeVisible();
  });
});

test.describe('choosing a language', () => {
  test('the picker groups the translations under their language', async ({ page }) => {
    await open(page, '');
    await page
      .locator(ACTIVE)
      .getByRole('button', { name: /Translation/ })
      .click();
    const menu = page.locator(ACTIVE).getByRole('radiogroup', { name: 'Translation' });
    // Each language named in English and then in itself, so that a reader can find a script
    // they do not read, and a reader of it finds its own name.
    await expect(menu.getByText('English', { exact: true })).toBeVisible();
    for (const heading of [
      'Tamil - தமிழ்',
      'Malayalam - മലയാളം',
      'Telugu - తెలుగు',
      'Kannada - ಕನ್ನಡ',
      // The Hebrew and Greek text, under the two languages it is in, each in its own script.
      'Hebrew · Greek - עברית · Ἑλληνικά',
    ]) {
      await expect(menu.getByText(heading, { exact: true })).toBeVisible();
    }
    await expect(menu.getByRole('radio', { name: /சத்திய வேதாகமம்/ })).toBeVisible();
    await expect(menu.getByRole('radio', { name: /இண்டியன் ரிவைஸ்டு வெர்ஸன்/ })).toBeVisible();
  });

  test('the interface language is chosen in the same menu, and remembered', async ({ page }) => {
    await open(page, '');
    await page
      .locator(ACTIVE)
      .getByRole('button', { name: /Translation/ })
      .click();
    await page.locator(ACTIVE).getByLabel('Language').selectOption('ta');
    await expect(page.locator(ACTIVE).getByRole('button', { name: FILTERS })).toBeVisible();
    // The language goes into the path, not the query: that is the address the reader will copy,
    // and the only one that previews in Tamil when they share it.
    await expect(page).toHaveURL(/\/ta\/(\?|$)/);
    await expect(page).not.toHaveURL(/lang=/);
    await page.reload();
    await waitForApp(page);
    await expect(page.locator(ACTIVE).getByRole('button', { name: FILTERS })).toBeVisible();
  });

  test('changing the text leaves the interface language alone', async ({ page }) => {
    await open(page, '?lang=ta');
    await page.locator(ACTIVE).getByRole('button', { name: TRANSLATION }).click();
    await page
      .locator(ACTIVE)
      .getByRole('radio', { name: /King James/ })
      .click();
    // The words stay Tamil; only the Bible changed.
    await expect(page.locator(ACTIVE).getByRole('button', { name: FILTERS })).toBeVisible();
    await expect(page).toHaveURL(/t=kjv/);
  });

  test('a shared link carries both the text and the language', async ({ page }) => {
    await open(page, '?lang=ta&t=kjv&ref=Ps.23.1');
    await expect(page.locator(PANEL).getByRole('heading', { name: 'சங்கீதம் 23:1' })).toBeVisible();
    // Brackets and all: they mark the words the translators supplied rather than found in the
    // Hebrew, which is the KJV's own convention and not ours to quietly drop.
    await expect(page.locator(PANEL)).toContainText('The LORD [is] my shepherd');
  });
});

/**
 * The language in the path.
 *
 * A static host serves one file per path and nothing per query, so `/ta/` is the only address
 * whose title, description and preview card are Tamil before any JavaScript has run. These check
 * both halves of that: the file a crawler is served, and the app a reader gets.
 */
test.describe('the Tamil pages', () => {
  test('open in Tamil with nothing in the query', async ({ page }) => {
    await page.goto('./ta/');
    await waitForApp(page);
    await expect(page.locator(ACTIVE).getByRole('button', { name: FILTERS })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
  });

  test('bring the Tamil Bible with them', async ({ page }) => {
    await page.goto('./ta/');
    await waitForApp(page);
    await expect(page.locator(ACTIVE).getByRole('button', { name: TRANSLATION })).toContainText(
      'BSI',
    );
  });

  test('serve Threads in Tamil too', async ({ page }) => {
    await page.goto('./ta/threads/');
    await waitForApp(page);
    await expect(page.locator(ACTIVE).getByRole('button', { name: FILTERS })).toBeVisible();
  });

  test('keep working for a reader whose browser asks for English', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-US' });
    const page = await context.newPage();
    await page.goto('./ta/');
    await waitForApp(page);
    // The file is Tamil; what the browser prefers does not get to overrule it.
    await expect(page.locator(ACTIVE).getByRole('button', { name: FILTERS })).toBeVisible();
    await context.close();
  });

  /**
   * What WhatsApp, Facebook and every crawler that does not run JavaScript are served. Fetched
   * as bytes rather than rendered, because that is exactly how they read it: this is the test
   * that would catch a Tamil link previewing in English.
   */
  test('preview in Tamil without running any JavaScript', async ({ request }) => {
    const response = await request.get('./ta/');
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).toContain('<html lang="ta"');
    expect(html).toContain('<title>வேதாகமக் குறுக்குக் குறிப்புகள்</title>');
    expect(html).toContain('property="og:locale" content="ta_IN"');
    expect(html).toContain('social-preview.ta.jpg');
    // The canonical URL is the published one, not the host this test happens to run against.
    expect(html).toMatch(/rel="canonical" href="[^"]*\/ta\/"/);
    // And it says where the other language lives, both ways round.
    expect(html).toContain('hreflang="en"');
    expect(html).toContain('hreflang="x-default"');
    const english = await (await request.get('./')).text();
    expect(english).toContain('hreflang="ta"');
    expect(english).toContain('<title>Bible Cross-References</title>');
    expect(english).toContain('property="og:locale" content="en_US"');
  });

  test('are reachable without JavaScript, by a link that is really there', async ({ request }) => {
    const html = await (await request.get('./')).text();
    // The noscript block is what a crawler that follows links reads; without it the Tamil pages
    // are addresses nothing points at.
    expect(html).toMatch(/<noscript>[\s\S]*தமிழ்[\s\S]*<\/noscript>/);
    expect(html).toMatch(/<noscript>[\s\S]*threads\/[\s\S]*<\/noscript>/);
  });
});

/**
 * Links that name their language in the query.
 *
 * They keep working, untouched, and quietly become the path form, so that the address the reader
 * copies next previews correctly.
 */
test.describe('a link that names its language in the query', () => {
  test('still opens in Tamil', async ({ page }) => {
    await open(page, '?lang=ta&ref=John.3.16');
    await expect(page.locator(PANEL).getByRole('heading', { name: 'யோவான் 3:16' })).toBeVisible();
  });

  test('moves the language into the path, keeping everything else', async ({ page }) => {
    await page.goto('./?lang=ta&ref=John.3.16&utm_source=whatsapp');
    await waitForApp(page);
    await expect(page).toHaveURL(/\/ta\/\?/);
    await expect(page).not.toHaveURL(/lang=ta/);
    const url = new URL(page.url());
    expect(url.searchParams.get('ref')).toBe('John.3.16');
    expect(url.searchParams.get('utm_source')).toBe('whatsapp');
  });

  test('does not add a history entry the reader has to press Back through', async ({ page }) => {
    await page.goto('./');
    await waitForApp(page);
    await page.goto('./?lang=ta');
    await waitForApp(page);
    await expect(page).toHaveURL(/\/ta\/$/);
    // Back goes to where the reader actually came from, not to the address before the rewrite.
    await page.goBack();
    await waitForApp(page);
    await expect(page).not.toHaveURL(/\/ta\//);
  });

  test('leaves an English link alone', async ({ page }) => {
    await page.goto('./?lang=en&ref=John.3.16');
    await waitForApp(page);
    // `?lang=en` is not noise: it is what stops a Tamil reader's own preference taking over.
    await expect(page).toHaveURL(/lang=en/);
  });
});

/**
 * Nothing in the chrome runs off the right edge, in any language, on either size of screen.
 *
 * Here rather than in `responsive.spec.ts`, which the phone project ignores on purpose, and
 * this has to run on a phone: the gesture hints swap on `(hover: none) and (pointer: coarse)`,
 * a property of the browser context rather than of the viewport, so a desktop page narrowed to
 * 412px still shows the mouse wording. A line that overflows is most likely the touch one, in the
 * longer language, and no amount of resizing a desktop window would show it.
 *
 * Measured, not photographed. The screens this sits on also carry the arcs, which a software
 * renderer draws differently run to run, so their snapshots allow 2% of the pixels — about
 * 7,500 on a phone. Three languages ran a line of text off the edge for less than that, so the
 * images compared equal while the app was visibly wrong. A number has no such tolerance.
 */
test.describe('the chrome fits, in every language', () => {
  for (const language of LOCALE_IDS) {
    test(`${language}: nothing reaches past the right edge`, async ({ page }) => {
      await page.goto(`./?lang=${language}`);
      await waitForApp(page);

      const measured = await page
        .locator(`${ACTIVE} [class*="stats"]`)
        .first()
        .evaluate((stats) => ({
          width: window.innerWidth,
          // Two signals, because one of them alone missed this. A line that does not wrap paints
          // past its own box without the box growing, so the *container's* own rect stays inside
          // the window and only its scrollable width gives it away; and the rows themselves are
          // spans holding other elements, so measuring leaf nodes — which was the first attempt —
          // measures the bits that sit safely inside and never the row that sticks out.
          overflow: stats.scrollWidth - stats.clientWidth,
          widest: Math.round(
            Math.max(
              stats.getBoundingClientRect().right,
              ...[...stats.children]
                .filter((row) => row.getBoundingClientRect().width > 0)
                .map((row) => row.getBoundingClientRect().right),
            ),
          ),
        }));
      expect(measured.overflow, `${language}: the stats scroll sideways`).toBe(0);
      expect(measured.widest, `${language}: a row of the stats`).toBeLessThanOrEqual(
        measured.width,
      );
    });
  }
});
