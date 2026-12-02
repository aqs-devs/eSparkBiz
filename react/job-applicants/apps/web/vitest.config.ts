import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
    // Keep paths relative to this config file even when Vitest is launched
    // from the monorepo root (for example, by an IDE test runner).
    root: fileURLToPath(new URL('.', import.meta.url)),

    plugins: [
        react(),
        tailwindcss(),
    ],

    resolve: {
        alias: [
            {
                find: '@',
                replacement: fileURLToPath(
                    new URL('./src', import.meta.url),
                ),
            },
            {
                find: '#src',
                replacement: fileURLToPath(
                    new URL('./src', import.meta.url),
                ),
            },
        ],
    },  

    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['./src/test/setup.ts'],
        pool: 'threads',
        maxWorkers: 1,
    },
});
