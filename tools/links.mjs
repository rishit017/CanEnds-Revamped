import { browserTest, snap } from './browser.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
await browserTest(async (p, errors) => {
  const data = JSON.parse(readFileSync('src/catalogue.json', 'utf8'))
  await p.setViewportSize({ width: 320, height: 568 })
  await p.goto('/catalogue')
  await p.waitForSelector('.rows')
  const paths = await p.locator('.rows a').evaluateAll((rows) => rows.map((n) => n.pathname))
  assert.equal(paths.length, 94)
  const failures = []
  for (const path of paths) {
    await p.goto(path, { waitUntil: 'domcontentloaded' })
    await p.waitForSelector('.spec', { timeout: 5500 })
    const item = data.find((r) => path.endsWith('/' + r.id))
    const check = await p.evaluate(async () => {
      const img = document.querySelector('figure img')
      await Promise.all([img.decode(), document.fonts.ready])
      return {
        cells: Array.from(document.querySelectorAll('td'))
          .map((e) => e.textContent)
          .filter(Boolean),
        inquiry: new URL(document.querySelector('.spec .action').href).searchParams.get('product'),
        original: document.querySelector('.spec .inline-link').href,
        overflow: document.documentElement.scrollWidth > innerWidth,
        wide: Array.from(document.querySelectorAll('.tablebox')).some(
          (e) => e.scrollWidth > e.clientWidth + 1,
        ),
      }
    })
    if (!check.inquiry.includes(item.model) || check.original !== item.source || check.overflow || check.wide)
      failures.push([path, check.wide, check.overflow])
    assert.deepEqual(check.cells, item.tables.flatMap((t) => t.rows.flat()).filter(Boolean))
    if (['drink-1', 'opening-5', 'beverage-1-200'].includes(item.id)) {
      await p.locator('table').first().scrollIntoViewIfNeeded()
      await snap(p, item.id)
    }
  }
  console.log('Inspected', paths.length, 'individual pages. Issues', JSON.stringify(failures))
  const list = []
  for (const group of ['/lids', '/cans']) {
    await p.goto(group)
    await p.waitForSelector('.models')
    list.push(...(await p.locator('.models a').evaluateAll((links) => links.map((n) => n.pathname))))
  }
  assert.equal(list.length, 11)
  for (const path of list) {
    await p.goto(path)
    await p.waitForSelector('.family-body')
    const actual = await p.locator('.rows a').evaluateAll((links) => links.map((n) => n.pathname))
    const expected = paths.filter((s) => s.startsWith(path + '/'))
    assert.deepEqual(actual.sort(), expected.sort())
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path)
  }
  console.log('Family navigation verified for all', list.length, 'groups')
  assert.deepEqual(errors, [])
  assert.deepEqual(failures, [])
}, true)
