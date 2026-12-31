import { browserTest, frame, snap } from './browser.mjs'
import assert from 'node:assert/strict'

await browserTest(async (p) => {
  const browser = p.context().browser()
  const url = 'http://127.0.0.1:5193/'
  const phone = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    viewport: { width: 390, height: 844 },
  })
  await phone.goto(url)
  await phone.waitForSelector('.ready')
  const cdp = await phone.context().newCDPSession(phone)
  async function swipe(y, d) {
    const point = (y) => [{ x: 187, y }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(y) })
    for (let i = 1; i <= 18; i++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: point(Math.round(y + (d * i) / 18)),
      })
      await phone.waitForTimeout(21)
    }
    await phone.waitForTimeout(210)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await phone.waitForTimeout(400)
    return Number(await phone.locator('.scene').getAttribute('data-frame'))
  }
  const up = await swipe(685, -480)
  const down = await swipe(166, 480)
  console.log('Touch cues', up, down)
  assert.ok(up > 0.5 && down < up)
  await frame(phone, 0)
  await snap(phone, 'touch')
  await phone.getByLabel('Open navigation').tap()
  await phone.locator('.mobile-nav a[href="/lids"]').tap()
  await phone.waitForSelector('.models')
  await phone.close()
  await p.goto('/proof.html')
  const report = await p.evaluate(async () => {
    const { createStage } = await import('/src/film/stage.ts')
    const output = []
    for (const [w, h] of [
      [800, 450],
      [320, 568],
    ]) {
      const canvas = document.createElement('canvas')
      canvas.style.cssText = 'display:block;width:' + w + 'px;height:' + h + 'px'
      document.body.append(canvas)
      const stage = createStage(canvas, document.createElement('canvas'))
      const thumb = document.createElement('canvas')
      thumb.width = 144
      thumb.height = 96
      const ctx = thumb.getContext('2d', { willReadFrequently: true })
      let min = 1,
        at = -1
      for (let i = 0; i <= 360; i++) {
        const t = i / 20
        stage.paint(t)
        ctx.clearRect(0, 0, 144, 96)
        ctx.drawImage(canvas, 0, 0, 144, 96)
        const b = ctx.getImageData(0, 0, 144, 96).data
        let n = 0
        for (let j = 3; j < b.length; j += 4) if (b[j]) n++
        const occupancy = n / (144 * 96)
        if (occupancy < min) {
          min = occupancy
          at = t
        }
      }
      stage.dispose()
      canvas.remove()
      output.push({ w, h, min, at })
    }
    return output
  })
  console.log('Minimum occupied foreground across 361 samples per size', report)
  assert.ok(report.every((r) => r.min > 0.01))
})
