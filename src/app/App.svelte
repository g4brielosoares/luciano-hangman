<!-- Página provisória da Fase 0: valida build, deploy e testes. Será substituída na Fase 3. -->
<main class="placeholder">
  <section class="panel">
    <h1 class="logo">HANGMAN</h1>
    <p class="status">Em construção</p>
  </section>
</main>

<style>
  .placeholder {
    display: grid;
    place-items: center;
    min-height: 100dvh;
    padding: var(--space-4);
  }

  .panel {
    padding: var(--space-6);
    text-align: center;
    background-color: var(--color-primary);
    border: var(--border-thick);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-hard-lg);
  }

  .logo {
    margin: 0;
    font-size: var(--text-display);
    font-weight: var(--weight-black);
    letter-spacing: 0.04em;
  }

  .status {
    margin: var(--space-2) 0 0;
    font-size: var(--text-lg);
    font-weight: var(--weight-bold);
  }
</style>
