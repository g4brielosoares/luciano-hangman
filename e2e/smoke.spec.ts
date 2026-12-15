import { expect, test } from '@playwright/test';

test('a página inicial carrega com o letreiro do jogo', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/^HANGMAN/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('HANGMAN');
});

test.describe('idioma da interface', () => {
  test.use({ locale: 'pt-BR' });

  test('segue o navegador em português', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page).toHaveTitle('HANGMAN: jogo da forca');
  });
});

test('a vitrine do kit de UI não existe no build de produção', async ({ page }) => {
  await page.goto('/?ui');
  await expect(page.getByRole('heading', { name: 'Botões' })).toHaveCount(0);
});
