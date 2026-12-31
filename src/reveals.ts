// Only regular page sections participate. Nothing is hidden while waiting for an observer.
const cards = '.models > a, .docs > a, .locations > div, .material-grid > img, .gallery > a'
const targets = [
  cards,
  '.range-heading, .tabs, .contact-strip > *, .range .fine',
  '.intro h1, .intro p, .essay, .essay h2, .essay p',
  '.catalogue h1, .spec h1, .sub-head h2, .subtype .published',
].join(', ')

export function watchSections(main: HTMLElement | null) {
  if (!main || !('IntersectionObserver' in window) || !('MutationObserver' in window)) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const observer = new IntersectionObserver((entries) => {
    const groups = new Map<Element, number>()
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      if (reduced.matches || !target.isConnected || target.matches(':focus-within')) continue
      if (target instanceof HTMLElement && target.matches(cards)) {
        const grid = target.parentElement!
        const index = groups.get(grid) ?? 0
        groups.set(grid, index + 1)
        target.style.setProperty('--reveal-step', String(Math.min(index, 3)))
      }
      target.classList.add('reveal-once')
    }
  })

  // Suspense mounts page sections later. Recheck only direct page children and
  // grids that change with the selected product category or archive year.
  const changes = new MutationObserver((records) => {
    for (const record of records) {
      record.removedNodes.forEach((node) => {
        if (!(node instanceof Element)) return
        observer.unobserve(node)
        node.querySelectorAll(targets).forEach((item) => observer.unobserve(item))
      })
      record.addedNodes.forEach(register)
    }
  })
  function register(node: Node) {
    if (!(node instanceof HTMLElement)) return
    if (node.matches(cards)) observer.observe(node)
    if (!node.matches('.section')) return
    node.querySelectorAll(targets).forEach((item) => observer.observe(item))
    node.querySelectorAll('.models, .gallery').forEach((grid) => changes.observe(grid, { childList: true }))
  }
  changes.observe(main, { childList: true })
  main.childNodes.forEach(register)
  return () => {
    observer.disconnect()
    changes.disconnect()
  }
}
