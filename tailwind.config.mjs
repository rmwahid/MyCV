export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx,vue,svelte}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: {
          950: 'var(--c-ink-950)',
          900: 'var(--c-ink-900)',
          800: 'var(--c-ink-800)',
          700: 'var(--c-ink-700)',
        },
        paper: {
          DEFAULT: 'var(--c-paper)',
          muted: 'var(--c-paper-muted)',
          dim: 'var(--c-paper-dim)',
        },
        accent: {
          DEFAULT: 'var(--c-accent)',
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
      },
      maxWidth: {
        content: 'var(--max-content)',
      },
    },
  },
  plugins: [],
};