import { execFileSync } from 'node:child_process';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const manifest = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
const pinnedVersion = manifest.dependencies['@playwright/cli'];
const launcher = fileURLToPath(new URL('./node_modules/.bin/playwright-cli', import.meta.url));
const installedVersion = execFileSync(launcher, ['--version'], { encoding: 'utf8' }).trim();
if (!/^\d+\.\d+\.\d+$/.test(pinnedVersion) || installedVersion !== pinnedVersion) {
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
