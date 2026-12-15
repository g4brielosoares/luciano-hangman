import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'pt-BR', reducedMotion: 'reduce' });

/** Varre a página pelas regras WCAG 2.1 A e AA e lista o que falhar. */
async function expectAccessible(page: Page, screen: string) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const report = violations.map(
    (v) => `${v.id}: ${v.help}\n  ${v.nodes.map((n) => n.target.join(' ')).join('\n  ')}`,
  );
  expect(report, `${screen}\n${report.join('\n')}`).toEqual([]);
}

test('telas de menu sem problemas de acessibilidade', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Jogar', exact: true })).toBeVisible();
  await expectAccessible(page, 'título');

  await page.getByRole('button', { name: 'Como jogar' }).click();
  await expect(page.getByRole('heading', { name: 'Como jogar' })).toBeVisible();
  await expectAccessible(page, 'como jogar');
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Opções' }).click();
  await expect(page.getByRole('heading', { name: 'Opções' })).toBeVisible();
  await expectAccessible(page, 'opções');
});

test('partida, pausa e resultado sem problemas de acessibilidade', async ({ page }) => {
  await page.goto('/?seed=7');
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Novo jogo' })).toBeVisible();
  await expectAccessible(page, 'novo jogo');

  await page.getByRole('button', { name: /Começar/ }).click();
  const keyboard = page.getByRole('group', { name: 'Teclado' });
  await expect(keyboard).toBeVisible();
  const word = await page.evaluate(
    () => JSON.parse(localStorage.getItem('hangman:v1') ?? '{}').activeSession.round.key as string,
  );
  const wrong = [...'ZYXWQKJ'].find((letter) => !word.includes(letter)) as string;
  await keyboard.getByRole('button', { name: wrong, exact: true }).click();
  await expectAccessible(page, 'partida');

  await page.getByRole('button', { name: 'Pausar' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expectAccessible(page, 'pausa');
  await page.keyboard.press('Escape');

  for (const letter of new Set(word.replace(/[^A-Z]/g, ''))) {
    await keyboard.getByRole('button', { name: letter, exact: true }).click();
  }
  await expect(page.getByRole('dialog', { name: 'Você ganhou!' })).toBeVisible();
  await expectAccessible(page, 'resultado');
});
