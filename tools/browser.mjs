import { chromium } from 'playwright-core'
import { createServer, preview } from 'vite'
import { mkdirSync } from 'node:fs'
export async function browserTest(test, prod = false) {
  mkdirSync('audit/qa', { recursive: true })
  const port = prod ? 5194 : 5193
  const host = '127.0.0.1'
  const server = prod
    ? await preview({ preview: { port, host, strictPort: true } })
    : await createServer({ server: { host, port, strictPort: true } })
  if (!prod) await server.listen()
  const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome', headless: true })
  const page = await browser.newPage({
    baseURL: 'http://' + host + ':' + port,
    viewport: { width: 1440, height: 900 },
  })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  page.on('response', (r) => {
    if (r.status() >= 400) console.log('status', r.status(), r.url())
  })
  page.on('console', (e) => {
    if (e.type() === 'error') {
      console.error(e.text().slice(0, 900))
      errors.push(e.text())
    }
  })
  try {
    await test(page, errors)
  } finally {
    await browser.close()
    await server.close()
  }
}
export async function frame(page, t) {
  await page.evaluate((t) => {
    const el = document.querySelector('.cinema')
    window.scrollTo(0, Math.round(((el.offsetHeight - innerHeight) * t) / 18))
  }, t)
  await page.waitForFunction(
    (t) => Math.abs(Number(document.querySelector('.scene')?.dataset.frame) - t) < 0.003,
    t,
    { timeout: 5000 },
  )
  await page.waitForTimeout(110)
}
export async function snap(page, name) {
  await page.screenshot({ path: 'audit/qa/' + name + '.jpg', quality: 92 })
}
