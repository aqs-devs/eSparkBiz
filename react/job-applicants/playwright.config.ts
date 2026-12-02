import { defineConfig, devices } from '@playwright/test';

const baseURL =
    process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:5174';
const e2eApiURL =
    process.env.PLAYWRIGHT_API_URL ?? 'http://127.0.0.1:3001';
const isCI = Boolean(process.env.CI);

export default defineConfig({
    testDir: './tests/e2e',
    forbidOnly: isCI,
    retries: isCI ? 2 : 0,
    workers: isCI ? 1 : undefined,
    reporter: [
        ['list'],
        ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ],
    use: {
        baseURL,
        ...devices['Desktop Chrome'],
        headless: true,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
        // Show the browser window
        // headless: false,
    
        // Slow down Playwright actions so you can watch them
        // launchOptions: {
        //   slowMo: 1500,
        // },
    },

    projects: [
        {
            name: 'setup',
            testMatch: /[\\/]setup\.ts$/,
        },
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
            dependencies: ['setup'],
            testIgnore: /(?:delete|restore)-applicant\.spec\.ts/,
        },
        {
            name: 'delete-setup',
            // Delete mutates the shared E2E applicant, so it runs after the
            // normal Chromium suite and resets the database before its test.
            testMatch: /[\\/]delete-setup\.ts$/,
            dependencies: ['chromium'],
        },
        {
            name: 'delete',
            testMatch: /delete-applicant\.spec\.ts/,
            dependencies: ['delete-setup'],
        },

        {
            name: 'restore-setup',
            testMatch: /[\\/]restore-setup\.ts$/,
            dependencies: ['delete'],
        },
        {
            name: 'restore',
            testMatch: /restore-applicant\.spec\.ts/,
            dependencies: ['restore-setup'],
        },
    ],

    webServer: [
        {
            name: 'web',
            command: 'npm run dev -w web -- --host 0.0.0.0 --port 5174',
            url: baseURL,
            env: {
                VITE_API_TARGET: e2eApiURL,
            },
            timeout: 180_000,
            reuseExistingServer: false,
        },
        {
            name: 'api',
            command: 'npm run dev:e2e -w api',
            url: `${e2eApiURL}/ping`,
            timeout: 30_000,
            reuseExistingServer: false,
            stdout: 'pipe',
            stderr: 'pipe',
        },
    ],
});
