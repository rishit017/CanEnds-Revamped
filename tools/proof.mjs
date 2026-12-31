import { chromium } from 'playwright-core'
import { createServer } from 'vite'
const server = await createServer({ server: { host: '127.0.0.1', port: 5191 } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const p = await browser.newPage({ viewport: { width: 840, height: 760 } })
  p.on('pageerror', console.error)
  p.on('console', (e) => console.log(e.type(), e.text().slice(0, 1200)))
  await p.goto('http://127.0.0.1:5191/proof.html')
  await p.waitForFunction(() => window.pose !== undefined, null, { timeout: 12000 })
  for (const t of [0, 1, 2, 1.5, 0]) {
    await p.evaluate((t) => window.pose(t), t)
    await p.screenshot({ path: 'audit/proof' + t + '.png' })
  }
} finally {
  await browser.close()
  await server.close()
}
