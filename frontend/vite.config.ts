import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: { include: ['tests/**/*.test.ts'], maxWorkers: 1 },
  server: { host: '127.0.0.1' },
});
