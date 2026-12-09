import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Never call the paid Claude API from tests, even when .env has ANTHROPIC_API_KEY
    env: { CHAT_AI: 'off' },
  },
});
