import { expect, test } from '../setup/playwright-fixtures';

const DEMO = '/_demo/foundation';
const ASSISTANT_PANEL_SELECTOR = '[data-testid="assistant-panel"]';

test.describe('asistan paneli tablet görünümü', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(DEMO);
    await expect(page.getByRole('heading', { level: 1, name: 'Atonota' })).toBeVisible();
  });

  test('panel kapanış hareketini doğru şekilde işler ve transitionrun olayını bekler', async ({ page }) => {
    // Asistan panelini aç
    const assistantButton = page.getByTestId('assistant-button');
    await expect(assistantButton).toBeVisible();
    await assistantButton.click();

    const panel = page.locator(ASSISTANT_PANEL_SELECTOR);
    await expect(panel).toBeVisible();
    
    // Kapanış süresinin sıfırdan büyük olduğundan emin ol
    const transitionDuration = await panel.evaluate((el) => {
      return getComputedStyle(el).transitionDuration;
    });
    
    expect(transitionDuration).not.toBe('0s');
    expect(parseFloat(transitionDuration)).toBeGreaterThan(0);
    
    // Kapat butonuna tıkla ve kapanış hareketini test et
    const closeButton = panel.getByTestId('assistant-close-button');
    await expect(closeButton).toBeVisible();
    
    // transitionrun olayını yakalayarak gerçekten kapanış animasyonunu denetleyelim
    const transitionRunPromise = new Promise((resolve) => {
      // Olay dinleyicisini ekleyerek transitionrun olayını yakala
      panel.on('transitionrun', (e) => {
        if (e.propertyName === 'transform') {
          resolve(e);
        }
      });
      
      // Kapat butonuna tıkla
      closeButton.click();
    });
    
    // transitionrun olayı beklensin
    const transitionEvent = await transitionRunPromise;
    
    // transitionrun olayının doğru şekilde çalıştığını doğrula
    expect(transitionEvent).toBeDefined();
    expect(transitionEvent.propertyName).toBe('transform');
  });

  test('kapanış süresinin sıfırdan büyük olduğundan emin ol', async ({ page }) => {
    // Asistan panelini aç
    const assistantButton = page.getByTestId('assistant-button');
    await expect(assistantButton).toBeVisible();
    await assistantButton.click();

    const panel = page.locator(ASSISTANT_PANEL_SELECTOR);
    await expect(panel).toBeVisible();

    // Kapanış süresinin sıfırdan büyük olduğundan emin ol
    const transitionDuration = await panel.evaluate((el) => {
      return getComputedStyle(el).transitionDuration;
    });
    
    expect(transitionDuration).not.toBe('0s');
    expect(parseFloat(transitionDuration)).toBeGreaterThan(0);
  });
});
