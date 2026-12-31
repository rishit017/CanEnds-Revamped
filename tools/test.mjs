import assert from 'node:assert/strict'
import { readFileSync, existsSync, writeFileSync } from 'node:fs'
import { browserTest, frame, snap } from './browser.mjs'
const data = JSON.parse(readFileSync('src/catalogue.json', 'utf8'))
assert.equal(data.length, 94)
assert.equal(new Set(data.map((d) => d.id)).size, 94)
assert.equal(data.flatMap((r) => r.tables).length, 87)
for (const r of data) {
  assert.ok(existsSync('dist' + r.photo))
  assert.match(r.source, /^https:\/\/www\.canends\.com\//)
}
const routes = [
  '/lids',
  '/cans',
  '/materials',
  '/catalogue',
  '/lids/easy',
  '/lids/easy/easy-1-200',
  '/cans/drink/drink-1',
  '/lids/beverage/beverage-2-202w',
  '/lids/peel/peel-1-211',
  '/cans/general',
  '/cans/fish',
  '/about',
  '/certificates',
  '/contact',
  '/inquiry',
  '/careers',
  '/news',
]
await browserTest(async (p, errors) => {
  p.setDefaultTimeout(10000)
  let failures = []
  const check = async (s) => {
    const problems = await p.evaluate(() => [
      ...(document.documentElement.scrollWidth > innerWidth
        ? ['overflow ' + document.documentElement.scrollWidth]
        : []),
      ...[...document.images].filter((x) => x.complete && x.naturalWidth === 0).map((x) => x.src),
    ])
    if (problems.length) failures.push([s, problems])
  }
  await p.goto('/')
  await p.waitForSelector('.ready')
  console.log(
    'Renderer',
    await p.evaluate(() => {
      const g = document.querySelector('.front').getContext('webgl2')
      const e = g.getExtension('WEBGL_debug_renderer_info')
      return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)
    }),
  )
  await p.evaluate(() => document.fonts.ready)
  const product = async (top = 100) => {
    await p.waitForTimeout(340)
    return p.screenshot({ clip: { x: 280, y: top, width: 880, height: 812 - top } })
  }
  const original = await product(265)
  await p.mouse.wheel(0, 240)
  await p.waitForFunction(() => Number(document.querySelector('.scene').dataset.frame) > 0.1)
  await p.keyboard.press('PageDown')
  await p.waitForTimeout(620)
  assert.ok(await p.locator('.scene').evaluate((n) => Number(n.dataset.frame) > 1))
  await frame(p, 2)
  const explosion = await product()
  await frame(p, 13)
  await frame(p, 2)
  const reverse = await product()
  const compare = async (a, b, name) => {
    writeFileSync('audit/qa/' + name + '-before.png', a)
    writeFileSync('audit/qa/' + name + '-after.png', b)
    const delta = await p.evaluate(
      async (imgs) => {
        const buffers = await Promise.all(
          imgs.map(async (str) => {
            const image = new Image()
            image.src = 'data:image/png;base64,' + str
            await image.decode()
            const c = document.createElement('canvas')
            c.width = image.width
            c.height = image.height
            const ctx = c.getContext('2d')
            ctx.drawImage(image, 0, 0)
            return ctx.getImageData(0, 0, c.width, c.height).data
          }),
        )
        return buffers[0].reduce((s, x, i) => s + Math.abs(x - buffers[1][i]), 0) / buffers[0].length
      },
      [a, b].map((bytes) => bytes.toString('base64')),
    )
    console.log(name, 'mean absolute channel difference', delta)
    if (delta > 0.04) failures.push([name, delta])
  }
  await compare(explosion, reverse, 'reverse')
  await p.evaluate(async () => {
    for (const n of [0.94, 0.07, 0.85, 0.66, 0.53, 0.42, 0.05, 0.99, 0.34]) {
      scrollTo(0, (document.querySelector('.cinema').offsetHeight - innerHeight) * n)
      await new Promise(requestAnimationFrame)
    }
  })
  await frame(p, 0)
  await compare(original, await product(265), 'rapid')
  await p.getByRole('button', { name: 'Products', exact: true }).click()
  await snap(p, 'menu')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('.mega').count(), 0)
  await p.locator('.chapter').nth(2).click()
  await p.waitForFunction(() => Math.abs(Number(document.querySelector('.scene').dataset.frame) - 6) < 0.01)
  await p.locator('.story-copy:visible a').first().click()
  await p.waitForURL('**/lids/easy')
  await p.locator('a[href$="easy-1-200"]').first().click()
  await p.waitForSelector('.spec')
  assert.equal(await p.locator('table').count(), 2)
  assert.equal(await p.getByText('58.80 ± 0.20 mm').count(), 2)
  await p.locator('.spec .primary').click()
  assert.match(await p.locator('input[name=product]').inputValue(), /200.*50mm/)
  await p.goto('/catalogue')
  await p.getByLabel('Product family').selectOption('easy')
  await p.getByLabel('Product subtype').selectOption('Round full aperture')
  await p.getByRole('searchbox').fill('200')
  assert.equal(await p.locator('.rows a').count(), 1)
  await p.reload()
  await p.waitForSelector('.rows a')
  assert.equal(await p.locator('.rows a').count(), 1)
  await p.goto('/careers')
  await p.waitForSelector('.editorial')
  assert.equal(
    await p.locator('a[href^="https://forms.gle"]').getAttribute('href'),
    'https://forms.gle/twkbc7X8PK6xwKsf9',
  )
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.setViewportSize({ width: 390, height: 844 })
  await p.goto('/')
  await p.waitForSelector('.simple')
  await snap(p, 'reduced')
  assert.equal(await p.locator('.simple').evaluate((n) => n.offsetHeight <= innerHeight), true)
  await p.getByLabel('Open navigation').click()
  await p.locator('.mobile-nav').getByText('Cans', { exact: true }).click()
  await p.waitForURL('**/cans')
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  for (const [width, height] of [
    [1400, 860],
    [390, 844],
    [320, 568],
    [768, 1024],
  ]) {
    await p.setViewportSize({ width, height })
    for (const [j, path] of routes.entries()) {
      await p.goto(path)
      await p.waitForSelector('main .section')
      await p.evaluate(() => document.fonts.ready)
      await check(path + '@' + width)
      if (width === 1400 || width === 390) await snap(p, 'page' + width + '-' + j)
    }
    console.log('Page checks', width, failures.length)
  }
  console.log('Browser errors', errors.length, 'issues', JSON.stringify(failures))
  assert.deepEqual(errors, [])
  assert.deepEqual(failures, [])
}, true)
