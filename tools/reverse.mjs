import { browserTest, frame, snap } from './browser.mjs'
await browserTest(async (p) => {
  await p.goto('/')
  await p.waitForSelector('.ready')
  await p.evaluate(() => document.fonts.ready)
  let i = 0
  for (const t of [0, 0.35, 1.5, 2, 3, 6.5, 8, 15.5, 16.5, 18, 16.5, 15.5, 8, 6.5, 3, 2, 1.5, 0.35, 0]) {
    await frame(p, t)
    await p.waitForTimeout(340)
    await p.screenshot({ path: 'audit/qa/r' + i + '.png' })
    console.log(i++, t, await p.locator('.scene').getAttribute('data-frame'))
  }
  await p.setViewportSize({ width: 375, height: 667 })
  await p.waitForTimeout(400)
  for (const t of [0.35, 2.55, 3.33, 4.42, 5.5, 6.5, 8, 11, 15.5, 16, 16.5]) {
    await frame(p, t)
    await snap(p, 'rphone' + t)
  }
}, true)
