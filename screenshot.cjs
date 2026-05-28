const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'screenshot-dashboard.png' });
  console.log('Dashboard captured');

  await page.goto('http://localhost:3000/expenses', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'screenshot-expenses.png' });
  console.log('Expenses captured');

  await page.goto('http://localhost:3000/analytics', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'screenshot-analytics.png' });
  console.log('Analytics captured');

  await browser.close();
  console.log('All done');
})();
