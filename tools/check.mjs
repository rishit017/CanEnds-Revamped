import { browserTest, frame, snap } from './browser.mjs'
await browserTest(async (p) => {
  await p.goto('/')
  await p.waitForSelector('.ready', { timeout: 11000 })
  await p.evaluate(() => document.fonts.ready)
  for (const [width, height, prefix] of [
    [1440, 900, 'd'],
    [390, 844, 'm'],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(410)
    for (const t of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 1.5, 0]) {
      await frame(p, t)
      await snap(p, prefix + t)
    }
  }
})
