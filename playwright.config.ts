import { defineConfig } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as fs from 'fs';

// 1. Unlock the Local Vault
dotenv.config();

// 2. Read the token from .token file OR fall back to AUTH_TOKEN from .env
let rawToken = fs.existsSync('.token') ? fs.readFileSync('.token', 'utf-8').trim() : '';
if (!rawToken && process.env.AUTH_TOKEN) {
  rawToken = process.env.AUTH_TOKEN.trim();
}

// ✨ 3. Smart Formatter: Guarantee the "Bearer " prefix is attached perfectly
const finalToken = rawToken && !rawToken.startsWith('Bearer') ? `Bearer ${rawToken}` : rawToken;

export default defineConfig({
  // Point Playwright to the AI-generated test folder
  testDir: './tests',
  
  // Run all API tests simultaneously for lightning speed
  fullyParallel: false,
  // Fail the build on CI if you accidentally left test.only in the code
  forbidOnly: !!process.env.CI,
  // 📊 EXECUTIVE HTML DASHBOARD CONFIGURATION
  reporter: [
    ['list'], // Keeps the terminal output clean and fast
    ['json', { outputFile: 'test-results.json' }], // Required for AI Triage Script
    ['html', { 
        open: 'on-failure',                // Automatically pop open the report if a test breaks
        outputFolder: 'playwright-report', // Clean, dedicated output folder
        host: '0.0.0.0',                   // Locks to localhost for easy local viewing
        port: 9223                         // Dedicated port so it doesn't clash with other local apps
    }]
  ],

  use: {
    // Inject the standard browser cookies we saved during login
    storageState: 'auth.json',
    // ✨ INJECT THE PERFECT HEADER: This attaches to every single API request automatically
    extraHTTPHeaders: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'Authorization': finalToken 
    },

    // 📸 ARTIFACT CAPTURE: The magic behind the HTML report
    // This attaches full network logs and API payloads to the report automatically!
    trace: 'retain-on-failure', 
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'petstore',
      use: {
        baseURL: 'https://petstore.swagger.io',
      },
      testMatch: /petstore\/.*\.spec\.ts/,
    },
    {
      name: 'trello',
      use: {
        // Trello API v1 is used as the base for all trello tests.
        baseURL: 'https://api.trello.com/1',
      },
      testMatch: /trello\/.*\.spec\.ts/,
    },
  ],
});