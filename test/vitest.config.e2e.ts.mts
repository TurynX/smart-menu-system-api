import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';

export default defineConfig({
  test: {
    include: ['**/*.e2e-spec.ts'],
    globals: true,
    environment: 'node',
    fileParallelism: false,
    server: {
      deps: {
        inline: [/@prisma\/orm-postgres/],
      },
    },
  },
  resolve: {
    tsconfigPaths: true, // Recurso nativo do Vite para ler o tsconfig
  },
  plugins: [
    swc.vite({
      module: { type: 'es6' },
    }),
  ],
});
