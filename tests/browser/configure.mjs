import { execFileSync } from 'node:child_process';
import { statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const launcher = fileURLToPath(new URL('./node_modules/.bin/playwright-cli', import.meta.url));
if (execFileSync(launcher, ['--version'], { encoding: 'utf8' }).trim() !== '0.1.18') {
    throw new Error('The installed Playwright CLI differs from the fixture pin');
}
const executablePath = chromium.executablePath();
if (!statSync(executablePath).isFile()) {
    throw new Error('The pinned Chromium browser is missing');
}
const config = {
    browser: {
        browserName: 'chromium',
        launchOptions: { executablePath, headless: true, chromiumSandbox: process.getuid?.() !== 0 },
    },
};
writeFileSync(new URL('../../.artifacts/browser-config.json', import.meta.url), JSON.stringify(config) + '\n');
