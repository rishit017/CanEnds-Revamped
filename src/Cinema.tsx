import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowUpRight, LayoutGrid } from 'lucide-react'
import { families, parts, productPath } from './products'
import { chapters, ease, last, pulse, stacked } from './film/track'
import { copyAlpha, extra, homeSides, rangeTime, scrollUnit, rangeBlend } from './film/showcase'

gsap.registerPlugin(ScrollTrigger)
const cues = [
  ...parts.map((p, i) => ({ ...p, caption: 'Construction   /   0' + (i + 1) + ' of 03' })),
  ...families.map((f) => ({
    ...f,
    link: productPath(f),
    caption: 'Product range   /   ' + f.category,
    label: '',
  })),
]
function Letters({ text }: { text: string }) {
  return text.split(' ').map((word, i) => (
    <span className="word" key={i}>
      {[...word].map((c, j) => (
        <span className={c === '.' ? 'glyph red' : 'glyph'} key={j}>
          {c}
        </span>
      ))}
      {i === 0 ? ' ' : ''}
    </span>
  ))
}
const poster = '/hero.webp'

// Slow the playhead near each readable pose without stopping or moving the chapter anchors.
function pacedCue(t: number) {
  const reveal = ease(2, 2.5, t) * (1 - ease(16.5, 17, t))
  const cycle = 2 * Math.PI
  return t - (0.38 * reveal * Math.sin(cycle * t)) / cycle
}

export function Cinema() {
  const wrap = useRef<HTMLDivElement>(null)
  const jump = useRef((_: number) => {})
  const [fallback, setFallback] = useState(false)
  useLayoutEffect(() => {
    const el = wrap.current!
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setFallback(media.matches)
    media.addEventListener('change', change)
    const remove = () => media.removeEventListener('change', change)
    if (media.matches || fallback) {
      if (media.matches) change()
      return remove
    }
    const find = (s: string) => el.querySelector<HTMLElement>(s)!
    const many = (s: string) => Array.from(el.querySelectorAll<HTMLElement>(s))
    const scene = find('.scene')
    const front = find('.front') as HTMLCanvasElement
    const back = find('.back') as HTMLCanvasElement
    const showPoster = find('.poster')
    const first = many('h1 .glyph'),
      second = many('.second .glyph'),
      copy = many('.story-copy')
    const nav = many('.chapter'),
      marks = find('.markers'),
      final = find('.ending')
    const shade = find('.shadow'),
      surface = find('.sweep'),
      explode = find('.exploded')
    let cancelled = false,
      stage: ReturnType<typeof import('./film/stage').createStage> | undefined
    let trigger: ScrollTrigger | undefined
    const progress = { t: 0 }
    let lastTime = -1
    function paint(force = false) {
      const t = pacedCue(rangeTime(progress.t))
      if (!stage || (!force && lastTime === t)) return
      lastTime = t
      const portrait = stacked(scene.clientWidth, scene.clientHeight)
      stage.paint(t)
      scene.dataset.frame = t.toFixed(4)
      const set = (el: HTMLElement, alpha: number, transform = '') => {
        if (alpha === 0 && el.style.visibility === 'hidden') return
        el.style.visibility = alpha === 0 ? 'hidden' : 'visible'
        el.style.opacity = String(alpha)
        el.style.transform = transform
      }
      first.forEach((node, i) => {
        const a = ease(0.012 + i * 0.025, 0.36 + i * 0.025, t)
        set(
          node,
          1 - ease(0.12, 0.66, a),
          'translate3d(' + -a * 22 + '%, ' + -a * 102 + '%,0) rotate(' + a * (-16 + (i % 3) * 14) + 'deg)',
        )
      })
      second.forEach((node, i) => {
        const a = ease(0.43 + i * 0.019, 0.76 + i * 0.019, t)
        const b = ease(1.13 + i * 0.009, 1.42 + i * 0.009, t)
        set(
          node,
          a * (1 - b),
          'translateY(' + (1 - a + b) * 123 + '%) rotate(' + ((1 - a) * 12 - b * 8) + 'deg)',
        )
      })
      set(marks, pulse(t, 1.035, 0.269, 0.075))
      set(explode, pulse(t, 2.02, 0.43, 0.15))
      copy.forEach((node, i) => {
        const c = i + 3
        const opacity =
          c >= 6 && t > 5.99 && t < 16.08
            ? copyAlpha(t - c)
            : pulse(t, c, portrait && c < 6 ? 0.31 : 0.393, 0.16)
        set(node, opacity, 'translateY(' + (c - t) * 38 + 'px)')
        node.inert = opacity < 0.28
      })
      const end = ease(17.52, 17.95, t)
      set(final, end, 'translateY(' + (1 - end) * 42 + 'px)')
      const floating = ease(0.03, 1, t) - ease(17, 18, t)
      const transition = ease(1.1, 1.85, t) - ease(16.94, 17.9, t)
      const focus = ease(2.23, 2.93, t) - ease(16.3, 17, t)
      const side = t < 5.5 ? pulse(t, 3) + pulse(t, 5) - pulse(t, 4) : Math.cos((t - 5) * Math.PI)
      const blend = rangeBlend(t)
      const x = portrait ? 0 : side * focus * 22 * (1 - blend) + stage.shadow.x * 100 * blend
      const y = portrait ? 84 - 7 * floating - 24 * focus : 94 - 16 * floating + 11 * transition - 5 * focus
      shade.style.left = 50 + x + '%'
      shade.style.top = y + '%'
      shade.style.transform = 'translate(-50%,-50%) scale(' + (1 + transition * 0.44 - focus * 0.43) + ')'
      shade.style.opacity = String(
        (0.84 - 0.28 * floating - 0.17 * focus) * (1 - blend + blend * stage.shadow.strength),
      )
      surface.style.transform =
        'translate3d(' +
        -x * 0.095 +
        '%,' +
        -4 * floating +
        '%,0) scale(' +
        (1 + 0.075 * floating + 0.05 * transition) +
        ')'
      surface.style.setProperty('--floor-shift', 6 * transition - 3 * focus + '%')
      nav.forEach((n, i) => {
        const on = t >= chapters[i][1] - 0.38 && (!chapters[i + 1] || t < chapters[i + 1][1] - 0.38)
        n.classList.toggle('current', on)
        n.setAttribute('aria-current', on ? 'step' : 'false')
      })
      el.style.setProperty('--played', String(t / last))
    }
    function fail() {
      if (!cancelled) setFallback(true)
    }
    front.addEventListener('webglcontextlost', fail)
    import('./film/stage')
      .then(({ createStage }) => {
        if (cancelled) return
        stage = createStage(front, back, find('.range-light'))
        const tween = gsap.to(progress, {
          t: last + extra,
          ease: 'none',
          duration: last,
          paused: true,
          onUpdate: () => paint(),
        })
        trigger = ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          animation: tween,
          scrub: 0.64,
          invalidateOnRefresh: true,
          onRefresh: () => {
            stage?.size()
            paint(true)
          },
        })
        jump.current = (t: number) => {
          if (!trigger) return
          const target =
            t > last
              ? trigger.end + scene.clientHeight
              : trigger.start + ((trigger.end - trigger.start) * scrollUnit(t)) / (last + extra)
          window.scrollTo({ top: target, behavior: 'smooth' })
        }
        paint(true)
        showPoster.style.display = 'none'
        scene.classList.add('ready')
      })
      .catch((err) => {
        console.error(err)
        fail()
      })
    return () => {
      cancelled = true
      remove()
      trigger?.kill()
      stage?.dispose()
      front.removeEventListener('webglcontextlost', fail)
    }
  }, [fallback])
  return (
    <div className={'cinema' + (fallback ? ' simple' : '')} ref={wrap}>
      <section key={String(fallback)} aria-label="Can Ends product presentation" className="scene">
        <div className="sweep" />
        <div className="range-light" />
        <div className="shadow" />
        <h1 aria-label="Freshness Sealed." className="hero-title">
          <Letters text="Freshness Sealed." />
        </h1>
        <picture>
          <source media="(max-aspect-ratio:104/100)" srcSet="/mobile.webp" />
          <img
            className="poster"
            src={poster}
            fetchPriority="high"
            alt="Three-piece ribbed metal can with a gold easy open end"
          />
        </picture>
        <canvas className="back" aria-hidden="true" />
        <canvas
          className="front"
          role="img"
          aria-label="Three-piece metal can with a ring-pull top, ribbed body and separate bottom end. The presentation continues with lid and can families."
        />
        <div className="range-veil" />
        {!fallback && (
          <>
            <h2 className="hero-title second" aria-label="Three-piece can.">
              <Letters text="Three-piece can." />
            </h2>
            <div className="markers">
              <span>Easy open end</span>
              <span>Ribbed body</span>
            </div>
            <div className="exploded micro">Three-piece construction</div>
            {cues.map((item, i) => (
              <div
                className={'story-copy ' + ((i < 3 ? i % 2 : homeSides[i - 3] < 0) ? 'right' : 'left')}
                key={item.name}
              >
                <div className="micro">
                  <i />
                  {item.caption}
                </div>
                <h2>
                  {item.name}
                  <span className="red">.</span>
                </h2>
                <p>{item.summary}</p>
                <a className="action" href={item.link}>
                  Explore {i < 3 ? item.label.toLowerCase() : ''} <ArrowUpRight />
                </a>
              </div>
            ))}
            <div className="ending">
              <h2>
                Freshness Sealed<span className="red">.</span>
              </h2>
            </div>
            <nav className="chapters" aria-label="Presentation chapters">
              {chapters.map(([name, t], i) => (
                <button
                  key={t}
                  className={'chapter ' + (i === 0 ? 'current' : '')}
                  aria-label={name}
                  onClick={() => jump.current(t)}
                >
                  <span>{name}</span>
                  <b />
                </button>
              ))}
            </nav>
          </>
        )}
        <div className="film-controls">
          <button
            className="scroll-down"
            onClick={() =>
              fallback
                ? location.assign('/catalogue')
                : jump.current(
                    Math.floor(
                      Number(wrap.current?.querySelector('.scene')?.getAttribute('data-frame') || 0) + 0.16,
                    ) + 1,
                  )
            }
          >
            <span>
              <ArrowDown size={19} />
            </span>
            <span className="full-label">{fallback ? 'View products' : 'Scroll to explore'}</span>
            <span className="short-label">{fallback ? 'Products' : 'Scroll'}</span>
          </button>
          <a className="browse" href="/catalogue">
            <LayoutGrid size={17} strokeWidth={1.7} />
            <span className="full-label">Product catalogue</span>
            <span className="short-label">Catalogue</span>
          </a>
        </div>
        <div className="progress" />
      </section>
    </div>
  )
}
