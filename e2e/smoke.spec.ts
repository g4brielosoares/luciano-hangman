import { expect, test } from '@playwright/test';

test('a página inicial carrega com o título do jogo', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('HANGMAN');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('HANGMAN');
});
