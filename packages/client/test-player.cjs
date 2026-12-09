const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const consoleLogs = [];
  const errors = [];
  
  page.on('console', msg => {
    consoleLogs.push(`${msg.type()}: ${msg.text()}`);
  });
  
  page.on('pageerror', error => {
    errors.push(error.message);
  });
  
  try {
    console.log('Navigating to http://localhost:5173...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
    
    // Wait a bit for the YouTube API to load
    await page.waitForTimeout(5000);
    
    // Click on a song to play it
    const songCards = await page.$$('.group.cursor-pointer');
    if (songCards.length > 0) {
      console.log('Found', songCards.length, 'song cards, clicking first one...');
      await songCards[0].click();
      await page.waitForTimeout(3000);
    }
    
    console.log('\n=== CONSOLE LOGS ===');
    consoleLogs.forEach(log => console.log(log));
    
    console.log('\n=== ERRORS ===');
    errors.forEach(err => console.log(err));
    
  } catch (error) {
    console.error('Test error:', error.message);
  }
  
  await browser.close();
})();