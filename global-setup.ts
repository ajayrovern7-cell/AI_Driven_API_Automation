import { chromium, type FullConfig } from '@playwright/test';
import 'dotenv/config';

async function globalSetup(config: FullConfig) {
  console.log('🌍 GLOBAL SETUP: Launching browser to bypass Microsoft SSO...');
  
  // 1. Launch a real browser (headless)
  const browser = await chromium.launch({ headless: false }); // set to false if you want to watch it happen!
  const context = await browser.newContext();
  const page = await context.newPage();

  let authToken = '';

  // 2. Secretly sniff the network traffic to steal the Bearer token
  page.on('request', request => {
    const authHeader = request.headers()['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      authToken = authHeader.replace('Bearer ', '');
    }
  });

  try {
    // 3. Go to the Seneca Login page
    await page.goto('https://rms.senecaglobal.in');
    // ✨ THE FIX: Click the Login button before looking for the email box
    console.log('➡️ Clicking the initial Login button...');
await page.locator('.mat-button-wrapper').click();

    // (If there is a specific "Log in with Microsoft" button on Seneca's page, uncomment the line below and adjust the text)
    // await page.getByText('Log in with Microsoft').click();

    // 4. Microsoft Email Screen
    console.log('➡️ Entering Email...');
    await page.locator('input[name="loginfmt"]').waitFor({ state: 'visible' });
    await page.locator('input[name="loginfmt"]').fill(process.env.USER_EMAIL!);
    await page.locator('input[type="submit"], #idSIButton9').click();

    // 5. Microsoft Password Screen
    console.log('➡️ Entering Password...');
    await page.locator('input[name="passwd"]').waitFor({ state: 'visible' });
    await page.locator('input[name="passwd"]').fill(process.env.USER_PASSWORD!);
    await page.locator('input[type="submit"], #idSIButton9').click();

    // ✨ THE FIX: The MFA Pause
    console.log('🛑 SCRIPT PAUSED: Please check your phone and manually enter the MFA code in the browser...');

    await page.waitForURL('**/dashboard', { timeout: 0 });

    console.log('✅ MFA Complete! Waiting for Seneca dashboard to load completely...');
    await page.waitForLoadState('networkidle');

  

    // // 6. Microsoft "Stay signed in?" Screen
    // const staySignedInBtn = page.locator('input[type="submit"], #idSIButton9');
    // try {
    //   await staySignedInBtn.waitFor({ state: 'visible', timeout: 5000 });
    //   await staySignedInBtn.click();
    // } catch (e) {
    //   // Ignore if this screen doesn't pop up
    // }

    // ✨ THE FIX: Handle the conditional "Stay signed in?" screen
    try {
      console.log('⏳ Checking for "Stay signed in?" screen...');
      
      // We target the exact ID you found in the Element HTML.
      // We only wait 5 seconds max since this screen should be visible immediately after MFA.
      const yesButton = page.locator('input#idSIButton9[value="Yes"]');
      await yesButton.waitFor({ state: 'visible', timeout: 5000 });
      
      console.log('➡️ Clicking "Yes" on Stay signed in screen...');
      await yesButton.click();
    } catch (e) {
      // If the screen didn't appear in 5 seconds, Microsoft skipped it. Just move on.
      console.log('✅ "Stay signed in" screen skipped by Microsoft.');
    }
    

    // 7. Wait for Seneca to fully load and the network token to be captured
    console.log('⏳ Waiting for Seneca dashboard to load...');
    await page.waitForLoadState('networkidle'); 

    // 8. Save the stolen token to our environment!
    if (!authToken) {
      throw new Error('❌ Logged in, but could not sniff the Auth Token from the network.');
    }

    process.env.AUTH_TOKEN = authToken;
    console.log('✅ GLOBAL SETUP: Microsoft SSO Bypassed! Token saved.');

  } catch (error) {
    console.error('❌ UI LOGIN FAILED:', error);
    throw error;
  } finally {
    // Always close the browser to free up memory
    await browser.close();
  }
}

export default globalSetup;