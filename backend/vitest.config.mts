import { defineConfig } from 'vitest/config';

// Tests junto al código (*.test.ts): unitarios con repositorios falsos y de integración con MongoDB en memoria.
export default defineConfig({
    test: {
        include: ['src/**/*.test.ts'],
        environment: 'node',
        // Cada suite de integración levanta su propio mongod en memoria: en paralelo fallan al arrancar.
        fileParallelism: false,
    },
});
