import { expect, test } from '@playwright/test';

test.use({ locale: 'pt-BR' });

test('depois da primeira visita, o jogo abre e funciona offline', async ({ page, context }) => {
  await page.goto('/');
  // Espera o service worker instalar tudo e assumir a página.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }),
      );
    }
  });

  await context.setOffline(true);
  await page.reload();

  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  await page.getByRole('button', { name: /Começar/ }).click();
  const keyboard = page.getByRole('group', { name: 'Teclado' });
  await expect(keyboard).toBeVisible();
  await keyboard.getByRole('button', { name: 'A', exact: true }).click();
  await expect(keyboard.getByRole('button', { name: /^A, (certa|errada)$/ })).toBeVisible();
});

test('o app é instalável: manifesto com nome e ícones', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBeTruthy();

  const manifest = await (await request.get(href as string)).json();
  expect(manifest).toMatchObject({ short_name: 'HANGMAN', display: 'standalone', start_url: '/' });
  for (const icon of manifest.icons as { src: string }[]) {
    expect((await request.get(icon.src)).ok(), icon.src).toBe(true);
  }
});
