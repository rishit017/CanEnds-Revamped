import { browserTest } from './browser.mjs'
import { writeFileSync } from 'node:fs'
await browserTest(async (page) => {
  await page.goto('/proof.html')
  for (const [name, w, h] of [
    ['hero', 1160, 1040],
    ['mobile', 520, 1100],
  ]) {
    const src = await page.evaluate(
      async ([w, h]) => {
        const { createStage } = await import('/src/film/stage.ts')
        const canvas = document.createElement('canvas')
        canvas.style.cssText = 'display:block;width:' + w + 'px;height:' + h + 'px'
        document.body.append(canvas)
        const stage = createStage(canvas, document.createElement('canvas'))
        stage.paint(0)
        const image = canvas.toDataURL('image/webp', 0.96)
        stage.dispose()
        canvas.remove()
        return image.split(',')[1]
      },
      [w, h],
    )
    const bytes = Buffer.from(src, 'base64')
    if (bytes.length < 10000) throw Error('No poster image')
    writeFileSync('public/' + name + '.webp', bytes)
    console.log(name, bytes.length)
  }
})
