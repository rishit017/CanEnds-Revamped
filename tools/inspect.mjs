import { browserTest, frame, snap } from './browser.mjs'
await browserTest(async (p) => {
  await p.goto('/')
  await p.waitForSelector('.ready', { timeout: 12000 })
  await p.evaluate(() => document.fonts.ready)
  for (const [width, height, prefix] of [
    [1366, 768, 'a'],
    [375, 667, 'b'],
    [768, 1024, 'c'],
    [844, 390, 'e'],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(320)
    for (const t of prefix === 'c' || prefix === 'e'
      ? [0, 1, 3, 11, 16]
      : [
          0, 0.35, 0.72, 1, 1.5, 2, 2.5, 2.68, 3, 3.45, 3.5, 3.62, 4, 4.5, 5, 5.5, 5.7, 6, 6.33, 6.5, 6.63, 7,
          8, 11, 12, 13, 14, 15.5, 16, 16.5, 17.5, 18,
        ]) {
      await frame(p, t)
      await snap(p, prefix + t)
    }
  }
}, true)
