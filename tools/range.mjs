import { browserTest } from './browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
mkdirSync('public/models', { recursive: true })
await browserTest(async (page) => {
  await page.goto('/proof.html')
  const images = await page.evaluate(async () => {
    const { families } = await import('/src/products.ts')
    const { displayModel } = await import('/src/film/range.ts')
    const { lightStudio, surfaces } = await import('/src/film/studio.ts')
    const T = window.THREE
    const r = new T.WebGLRenderer({ antialias: true, alpha: true })
    r.setSize(900, 800)
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(24, 1.125, 0.3, 40)
    const m = surfaces()
    lightStudio(r, scene)
    return families.map(({ id }, i) => {
      const g = displayModel(m, id)
      scene.add(g)
      g.rotation.set(i < 6 ? 0.91 : 0.49, i < 6 ? -0.47 : 0.25, i % 2 ? 0.26 : -0.26, 'ZXY')
      camera.position.z = i < 6 ? 6.1 : i === 10 ? 10.25 : 9.14
      r.render(scene, camera)
      const src = r.domElement.toDataURL('image/webp', 0.94)
      scene.remove(g)
      return [id, src.split(',')[1]]
    })
  })
  for (const [id, src] of images) writeFileSync('public/models/' + id + '.webp', Buffer.from(src, 'base64'))
})
