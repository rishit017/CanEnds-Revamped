import { browserTest } from './browser.mjs'
import { writeFileSync } from 'node:fs'
await browserTest(async (p) => {
  await p.goto('/')
  await p.waitForSelector('.ready')
  const report = []
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(400)
    const result = await p.evaluate(async () => {
      const frames = [],
        stage = document.querySelector('.scene'),
        timeline = document.querySelector('.cinema')
      const total = timeline.offsetHeight - innerHeight
      const raf = () => new Promise(requestAnimationFrame)
      const start = await raf()
      let now = start,
        prev,
        frame
      while (now - start < 8500) {
        const u = (now - start) / 8500
        window.scrollTo(0, total * u)
        prev = now
        now = await raf()
        frame = Number(stage.dataset.frame)
        frames.push([frame, now - prev])
      }
      scrollTo(0, 0)
      const stats = (from, to) => {
        const delays = frames
          .filter(([t]) => t >= from && t < to)
          .map((x) => x[1])
          .sort((a, b) => a - b)
        const avg = delays.reduce((a, b) => a + b, 0) / delays.length
        return {
          frames: delays.length,
          averageFps: Math.round(1000 / avg),
          p95ms: Math.round(delays[Math.floor(delays.length * 0.95)]),
          worstMs: Math.round(delays.at(-1)),
        }
      }
      return {
        viewport: [innerWidth, innerHeight],
        opening: stats(0, 2.2),
        focus: stats(2.2, 5.8),
        families: stats(5.8, 16.7),
        all: stats(0, 19),
      }
    })
    console.log(result)
    report.push(result)
    await p.waitForTimeout(500)
  }
  writeFileSync('audit/qa/timing.json', JSON.stringify(report, null, 2))
}, true)
