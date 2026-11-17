import { defineConfig } from 'vitest/config';

// Tests unitarios: viven junto al código como *.test.ts y no tocan la base de datos.
export default defineConfig({
    test: {
        include: ['src/**/*.test.ts'],
        environment: 'node',
    },
});
