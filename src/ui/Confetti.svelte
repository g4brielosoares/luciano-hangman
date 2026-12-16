<script lang="ts">
  import { onMount } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';

  interface Props {
    /** Cores (nomes de tokens CSS), repetidas em rodízio. */
    colors?: readonly string[];
    count?: number;
  }

  let {
    colors: colorTokens = ['--green-400', '--green-300', '--gold', '--paper', '--ink'],
    count = 90,
  }: Props = $props();

  /** Explosão de confete quadrado (pixels de fliperama). Some sozinha. */
  const DURATION_MS = 1800;
  const GRAVITY = 0.32;

  let canvas: HTMLCanvasElement;

  onMount(() => {
    if (prefersReducedMotion.current) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    // Mede no primeiro quadro: dentro de um <dialog>, este componente monta antes de o
    // diálogo abrir, quando o canvas ainda tem tamanho zero.
    let frame = requestAnimationFrame((now) => {
      const styles = getComputedStyle(canvas);
      const colors = colorTokens.map((name) => styles.getPropertyValue(name).trim());
      const ratio = window.devicePixelRatio || 1;
      const width = (canvas.width = canvas.clientWidth * ratio);
      const height = (canvas.height = canvas.clientHeight * ratio);

      const particles = Array.from({ length: count }, (_, i) => ({
        x: width / 2,
        y: height * 0.45,
        vx: (Math.random() - 0.5) * 22 * ratio,
        vy: (-Math.random() * 18 - 6) * ratio,
        size: (Math.random() * 6 + 6) * ratio,
        spin: Math.random() * Math.PI,
        color: colors[i % colors.length] ?? 'green',
      }));

      const startedAt = now;
      const draw = (now: number) => {
        const progress = (now - startedAt) / DURATION_MS;
        context.clearRect(0, 0, width, height);
        if (progress >= 1) return;

        context.globalAlpha = 1 - progress ** 3;
        for (const p of particles) {
          p.vy += GRAVITY * ratio;
          p.vx *= 0.985;
          p.x += p.vx;
          p.y += p.vy;
          p.spin += 0.15;
          context.save();
          context.translate(p.x, p.y);
          context.scale(Math.cos(p.spin), 1); // "vira" no ar
          context.fillStyle = p.color;
          context.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          context.restore();
        }
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    });

    return () => cancelAnimationFrame(frame);
  });
</script>

<canvas bind:this={canvas} class="confetti" aria-hidden="true"></canvas>

<style>
  .confetti {
    position: fixed;
    inset: 0;
    z-index: var(--z-toast);
    inline-size: 100%;
    block-size: 100%;
    pointer-events: none;
  }
</style>
