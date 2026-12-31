import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import type { Family } from './products'
import { familySides } from './film/showcase'
import './family-film.css'

const descriptions: Record<string, string[]> = {
  easy: [
    'A ring pull lifts the circular panel. Compare the tinplate and TFS sheets for each listed size.',
    'A full opening follows the rounded corners of the rectangular end. Compare the length and width of each format.',
    'The pull tab sits at one end of the oval panel. Browse the four listed oval formats.',
    'A smaller scored opening leaves the surrounding panel in place for pouring.',
    'A full circular opening in aluminium. Compare the available curl dimensions and opening forces.',
    'An aluminium end with a tapered pour opening. Ask about the two listed nominal sizes.',
  ],
  beverage: [
    'The ring and scored panel pull away together. Select a size to check the available fit and opening specifications.',
    'The tab presses the scored panel inward and stays attached to the end. Browse the listed Stay On Tab sizes.',
  ],
  general: [
    'The wall and bottom are drawn as one piece. Only the top end separates from the body.',
    'The cylindrical body is open at both ends. The top and bottom are separate pieces joined to the wall.',
  ],
}

type Props = { family: Family; groups: string[]; links: string[]; hasSizes: boolean; children: ReactNode }

export function FamilyFilm({ family: f, groups, links, hasSizes, children }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const notes = descriptions[f.id] ?? [f.summary]
  const multi = notes.length > 1
  useEffect(() => {
    const root = ref.current!
    const canvas = root.querySelector('canvas')!
    const query = matchMedia('(prefers-reduced-motion: reduce), (max-height: 510px)')
    let stop: (() => void) | undefined,
      version = 0
    function reset() {
      version++
      stop?.()
      stop = undefined
      root.classList.remove('ff-ready')
      root.classList.add('ff-static')
    }
    async function setup() {
      reset()
      if (query.matches) return
      root.classList.remove('ff-static')
      const current = version
      try {
        const { startFamily } = await import('./film/family')
        if (current === version) stop = startFamily(root, f.id, f.category === 'Lids')
      } catch {
        if (current === version) reset()
      }
    }
    setup()
    query.addEventListener('change', setup)
    canvas.addEventListener('webglcontextlost', reset)
    return () => {
      query.removeEventListener('change', setup)
      canvas.removeEventListener('webglcontextlost', reset)
      reset()
    }
  }, [f])
  return (
    <div
      ref={ref}
      className="family-film"
      style={
        {
          '--ff-count': notes.length,
          '--ff-length': f.id === 'general' ? '235svh' : multi ? '204svh' : '112svh',
        } as React.CSSProperties
      }
    >
      <div className="ff-stage">
        <div className="ff-poster">{children}</div>
        <div className="ff-live">
          <div className="range-light" />
          <canvas aria-hidden="true" />
          <div className="range-veil" />
          <div className="ff-top">
            <div className="trail">
              <a href="/catalogue">Catalogue</a> / <a href={'/' + f.category.toLowerCase()}>{f.category}</a>
              {multi && (
                <>
                  {' '}
                  / <h1>{f.name}</h1>
                </>
              )}
            </div>
            <a href={links[0]} className="ff-skip">
              {hasSizes ? 'Browse sizes' : 'Skip animation'} <ArrowDown size={16} />
            </a>
          </div>
          {notes.map((description, i) => {
            const Title = multi ? 'h2' : 'h1'
            return (
              <div className={'ff-copy ' + (familySides[i] < 0 ? 'ff-right' : '')} key={groups[i]}>
                <div className="micro">
                  <i />
                  {multi ? '0' + (i + 1) + ' / 0' + notes.length : f.category}
                </div>
                <Title>
                  {multi ? groups[i] : f.name}
                  <em>.</em>
                </Title>
                <p>{description}</p>
                <a className="action" href={links[i]}>
                  {hasSizes ? 'View sizes' : 'Product details'}
                  <ArrowDown />
                </a>
              </div>
            )
          })}
          <div className="ff-bottom">
            <span className="micro">
              <ArrowDown size={15} /> Scroll to explore
            </span>
            {f.id === 'beverage' && (
              <a href={links[2]}>
                Packaging sheets <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
