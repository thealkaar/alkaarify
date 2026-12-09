const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const consoleLogs = []
  const errors = []
  
  page.on('console', msg => {
    consoleLogs.push(`${msg.type()}: ${msg.text()}`)
  })
  
  page.on('pageerror', error => {
    errors.push(error.message)
  })
  
  try {
    console.log('Navigating to http://localhost:5173...')
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 })
    
    // Wait for player to initialize
    await page.waitForTimeout(8000)
    
    // Find and click on a song card
    const songCards = await page.$$('.group.cursor-pointer')
    console.log('Found', songCards.length, 'song cards')
    
    if (songCards.length > 0) {
      console.log('Clicking first song card...')
      await songCards[0].click()
      
      // Wait for playback to start
      await page.waitForTimeout(5000)
      
      // Check if player state is playing
      const isPlaying = await page.evaluate(() => {
        // Try to access the player state through the React context
        return document.querySelector('.group.cursor-pointer')?.textContent || 'unknown'
      })
      console.log('Player state check:', isPlaying)
    }
    
    console.log('\n=== CONSOLE LOGS ===')
    consoleLogs.forEach(log => console.log(log))
    
    console.log('\n=== ERRORS ===')
    errors.forEach(err => console.log(err))
    
  } catch (error) {
    console.error('Test error:', error.message)
  }
  
  await browser.close()
})()