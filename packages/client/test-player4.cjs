const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  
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
    await page.waitForTimeout(10000)
    
    // Find and click on a song card - use more specific selector
    const songCards = await page.$$('div.group.cursor-pointer')
    console.log('Found', songCards.length, 'song cards')
    
    if (songCards.length > 0) {
      // Get the first song card's title for verification
      const firstCard = songCards[0]
      const title = await firstCard.$eval('h4', el => el.textContent).catch(() => 'unknown')
      console.log('First song title:', title)
      
      console.log('Clicking first song card...')
      await firstCard.click()
      
      // Wait for playback to start
      await page.waitForTimeout(5000)
      
      // Check for play logs
      const playLogs = consoleLogs.filter(log => log.includes('playSong') || log.includes('load()') || log.includes('play()'))
      console.log('Play-related logs:', playLogs)
    }
    
    console.log('\n=== ALL CONSOLE LOGS ===')
    consoleLogs.forEach(log => console.log(log))
    
    console.log('\n=== ERRORS ===')
    errors.forEach(err => console.log(err))
    
  } catch (error) {
    console.error('Test error:', error.message)
  }
  
  await browser.close()
})()