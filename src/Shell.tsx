import { useState, useEffect, useRef } from 'react'
import { ArrowUpRight, ArrowUp, ChevronDown, Menu, X, Download, LayoutGrid, ArrowRight, Mail } from 'lucide-react'
import { families, productPath } from './products'

const company = [
  ['About us', '/about'],
  ['Certificates', '/certificates'],
  ['Careers & vacancies', '/careers'],
]
const products = [
  ['Lids', '/lids'],
  ['Cans', '/cans'],
  ['Materials', '/materials'],
]
const info = [
  ['News & Media', '/news'],
  ['Contact', '/contact'],
]
const links = (items: string[][]) =>
  items.map(([label, href]) => (
    <a key={href} href={href}>
      {label}
    </a>
  ))

export function Header({ home }: { home: boolean }) {
  const [menu, set] = useState('')
  const box = useRef<HTMLElement>(null)
  const toggle = (id: string) => set(menu === id ? '' : id)
  useEffect(() => {
    const panel = box.current!
    const close = (ev: Event) => {
      if (!panel.contains(ev.target as Node)) set('')
    }
    const key = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        panel.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus()
        set('')
      }
    }
    const onScroll = () =>
      panel.classList.toggle(
        'filled',
        !home ||
          (window.scrollY > 0 &&
            window.scrollY >=
              (document.querySelector<HTMLElement>('.cinema')?.offsetHeight || Infinity) -
                window.innerHeight -
                2),
      )
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    document.addEventListener('keydown', key)
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
      document.removeEventListener('keydown', key)
    }
  }, [home])
  return (
    <>
      <a className="skip" href={home ? '#range' : '#main'}>
        {home ? 'Skip presentation' : 'Skip navigation'}
      </a>
      <header ref={box} className={'site-header ' + (menu ? 'open ' : '') + (!home ? 'filled' : '')}>
        <a href="/" aria-label="Can Ends Group home">
          <img src="/assets/logo.png" className="logo" width="180" height="51" alt="Can Ends" />
        </a>
        <nav className="desktop" aria-label="Main">
          {['Products', 'Company'].map((id) => (
            <div key={id}>
              <button aria-expanded={id === menu} onClick={() => toggle(id)}>
                {id}
                <ChevronDown />
              </button>
              {menu === id &&
                (id === 'Products' ? (
                  <div className="mega dropdown">
                    {products.slice(0, 2).map(([title, url]) => (
                      <div key={title}>
                        <a className="lead" href={url}>
                          {title}
                          <ArrowRight />
                        </a>
                        {families
                          .filter((f) => f.category === title)
                          .map((f) => (
                            <a key={f.id} href={productPath(f)}>
                              {f.name}
                            </a>
                          ))}
                      </div>
                    ))}
                    <div>
                      <a className="lead" href="/materials">
                        Materials <ArrowRight />
                      </a>
                      <a href="/materials">Tinplate / TFS sheets and coils</a>
                      <a className="lead" href="/catalogue">
                        <LayoutGrid /> Product catalogue
                      </a>
                      <a href="/assets/brochure.pdf" download>
                        <Download /> Download brochure
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="company-menu dropdown">{links(company)}</div>
                ))}
            </div>
          ))}
          {links(info)}
        </nav>
        <a href="/inquiry" className="action primary" aria-label="Product inquiry">
          <span className="full-label">Product inquiry</span>
          <span className="short-label">Inquiry</span>
          <ArrowUpRight />
          <Mail className="compact-inquiry" aria-hidden="true" />
        </a>
        <button
          className="hamburger"
          aria-label={menu ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menu === 'mobile'}
          onClick={() => toggle('mobile')}
        >
          {menu ? <X /> : <Menu />}
        </button>
        {menu === 'mobile' && (
          <nav className="mobile-nav" aria-label="Mobile">
            {links([['Product catalogue', '/catalogue'], ['Product inquiry', '/inquiry'], ...products, ...company, ...info])}
            <a href="/assets/brochure.pdf" download>
              Brochure <Download size={18} />
            </a>
          </nav>
        )}
      </header>
    </>
  )
}

export function Footer() {
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <a href="/">
            <img src="/assets/logo.png" className="logo" width="180" height="51" alt="Can Ends home" />
          </a>
          <address>
            Y-58, SAIF Suites
            <br />
            Sharjah, United Arab Emirates
          </address>
          <a href="mailto:info@canends.com">info@canends.com</a>
          <a href="tel:+971509787008">+971 509787008</a>
        </div>
        <div>
          <strong>Products</strong>
          {links([...products, ['Product catalogue', '/catalogue']])}
        </div>
        <div>
          <strong>Group</strong>
          {links([...company, info[0]])}
        </div>
        <div>
          <strong>Get in touch</strong>
          {links([info[1], ['Product inquiry', '/inquiry']])}
          <a href="/assets/brochure.pdf" download>
            Download brochure <Download size={15} />
          </a>
        </div>
      </div>
      <div className="copyright">
        <span>© Can Ends Packaging Limited</span>
        <a href="#top">
          Back to top <ArrowUp size={16} />
        </a>
      </div>
    </footer>
  )
}
export function Range({ category }: { category?: string }) {
  const [tab, set] = useState(category || 'Lids')
  const items = families.filter((f) => f.category === tab)
  return (
    <section id="range" className="range section">
      <div className="range-heading">
        {category ? (
          <h1>
            {category}
            <em>.</em>
          </h1>
        ) : (
          <h2>
            Product range<em>.</em>
          </h2>
        )}
        <a href="/catalogue" className="inline-link">
          Search catalogue <ArrowUpRight />
        </a>
      </div>
      <div className="tabs">
        {products.map(([label, url]) =>
          category || label === 'Materials' ? (
            <a className={label === tab ? 'active' : ''} href={url} key={url}>
              {label}
              {label === 'Materials' && <ArrowUpRight size={16} />}
            </a>
          ) : (
            <button key={label} aria-pressed={label === tab} onClick={() => set(label)}>
              {label}
            </button>
          ),
        )}
      </div>
      <div className="models">
        {items.map((f, i) => (
          <a key={f.id} href={productPath(f)}>
            <figure>
              <img loading="lazy" src={'/models/' + f.id + '.webp'} alt="" width="900" height="800" />
              <span className="micro">0{i + 1}</span>
            </figure>
            <div>
              <h3>{f.name}</h3>
              <ArrowUpRight strokeWidth={1.6} />
            </div>
          </a>
        ))}
      </div>
      <p className="fine">
        Product illustrations are visual reconstructions. See the catalogue for published specifications.
      </p>
    </section>
  )
}
export function ContactStrip() {
  return (
    <section className="contact-strip section">
      <h2>
        Product inquiry<em>.</em>
      </h2>
      <div>
        <p>Tell us the size, material and finish you need.</p>
        <a className="action primary" href="/inquiry">
          Get in touch <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}
