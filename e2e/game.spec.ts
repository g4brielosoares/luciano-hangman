import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'pt-BR' });

/** A semente fixa a palavra sorteada; a página lê a palavra salva para jogar. */
const START = '/?seed=7';

async function currentWord(page: Page): Promise<string> {
  return page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('hangman:v1') ?? '{}');
    return data.activeSession.round.key as string;
  });
}

function uniqueLetters(word: string): string[] {
  return [...new Set(word.replace(/[^A-Z]/g, ''))];
}

async function startGameWithKeyboard(page: Page) {
  await page.goto(START);
  // A tela de título carrega sob demanda: o Enter só vale depois que "Jogar" tem o foco.
  await expect(page.getByRole('button', { name: 'Jogar', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  // Também espera o foco em "Começar": durante a transição de tela, o Enter é ignorado.
  await expect(page.getByRole('button', { name: /Começar/ })).toBeFocused();
  await page.keyboard.press('Enter'); // Novo jogo: Enter começa.
  await expect(page.getByRole('group', { name: 'Teclado' })).toBeVisible();
}

test('partida completa só com teclado, e o recorde sobrevive ao recarregar', async ({ page }) => {
  await startGameWithKeyboard(page);

  for (const letter of uniqueLetters(await currentWord(page))) {
    await page.keyboard.press(letter.toLowerCase());
  }

  const result = page.getByRole('dialog', { name: 'Você ganhou!' });
  await expect(result).toBeVisible();
  await expect(result.getByText('Novo recorde!')).toBeVisible();

  await page.keyboard.press('Escape'); // Esc no resultado = menu.
  await expect(page.getByRole('heading', { name: 'HANGMAN' })).toBeVisible();

  await page.reload();
  await expect(page.getByText('Melhor sequência')).toBeVisible();
});

test('partida completa só com toques/cliques', async ({ page }) => {
  await page.goto(START);
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  await page.locator('label', { hasText: 'Difícil' }).click();
  await page.getByRole('button', { name: /Começar/ }).click();

  const word = await currentWord(page);
  const keyboard = page.getByRole('group', { name: 'Teclado' });

  // Um erro marca a tecla e desenha uma parte.
  const wrong = [...'ZYXWQKJ'].find((letter) => !word.includes(letter)) as string;
  await keyboard.getByRole('button', { name: wrong, exact: true }).click();
  await expect(keyboard.getByRole('button', { name: `${wrong}, errada` })).toBeVisible();
  await expect(page.getByRole('meter', { name: 'Vidas: 6 de 7' })).toHaveAttribute(
    'aria-valuenow',
    '6',
  );

  for (const letter of uniqueLetters(word)) {
    await keyboard.getByRole('button', { name: letter, exact: true }).click();
  }
  await expect(page.getByRole('dialog', { name: 'Você ganhou!' })).toBeVisible();
});

test('a palavra em andamento é retomada depois de recarregar', async ({ page }) => {
  await startGameWithKeyboard(page);
  const first = (await currentWord(page))[0] as string;
  await page.keyboard.press(first.toLowerCase());

  await page.reload();
  await page.getByRole('button', { name: 'Continuar partida' }).click();

  const keyboard = page.getByRole('group', { name: 'Teclado' });
  await expect(keyboard.getByRole('button', { name: `${first}, certa` })).toBeVisible();
});

test('desistir pede confirmação e conta como derrota', async ({ page }) => {
  await startGameWithKeyboard(page);

  await page.keyboard.press('Escape');
  await page
    .getByRole('dialog', { name: 'Pausa' })
    .getByRole('button', { name: 'Desistir' })
    .click();
  await page
    .getByRole('dialog', { name: 'Desistir desta palavra?' })
    .getByRole('button', { name: 'Desistir' })
    .click();

  await expect(page.getByRole('dialog', { name: 'Você perdeu!' })).toBeVisible();
});

test('o "voltar" do navegador pausa a palavra em vez de sair', async ({ page }) => {
  await startGameWithKeyboard(page);
  await page.goBack();
  await expect(page.getByRole('dialog', { name: 'Pausa' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Teclado' })).toBeAttached();
});

test('o "voltar" do navegador volta do novo jogo para o título', async ({ page }) => {
  await page.goto(START);
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Novo jogo' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('button', { name: 'Jogar', exact: true })).toBeVisible();
});

test('o idioma troca na hora, fica salvo e vale para as palavras', async ({ page }) => {
  await page.goto(START);
  await page.getByRole('button', { name: 'Opções' }).click();
  await page.locator('label', { hasText: 'English' }).click();

  await expect(page.getByRole('dialog', { name: 'Options' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  // O novo jogo não escolhe idioma: a palavra vem da lista em inglês.
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'New game' })).toBeVisible();
  await expect(page.getByRole('radio', { name: /English|Português/ })).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('group', { name: 'Keyboard' })).toBeVisible();
  const language = await page.evaluate(
    () => JSON.parse(localStorage.getItem('hangman:v1') ?? '{}').activeSession.language,
  );
  expect(language).toBe('en');
});

test('Esc abre a pausa e outro Esc continua o jogo', async ({ page }) => {
  await startGameWithKeyboard(page);
  const pause = page.getByRole('dialog', { name: 'Pausa' });

  await page.keyboard.press('Escape');
  await expect(pause).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(pause).toBeHidden();
  await page.waitForTimeout(300);
  await expect(pause).toBeHidden();
});
