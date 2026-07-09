import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        globals: true,
        include: ['test/**/*.{test,spec}.{ts,js}'],
        coverage: {
            provider: 'v8',
            reportsDirectory: './coverage',
            reporter: ['text', 'text-summary', 'html'],
            include: ['src/utils.ts', 'src/pages/api/**/*.ts', 'netlify/edge-functions/**/*.js']
        }
    }
});
