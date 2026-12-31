import { createRoot } from 'react-dom/client'
import { lazy, Suspense } from 'react'
import { Header, Footer, Range, ContactStrip } from './Shell'
import { byId } from './products'
import { watchSections } from './reveals'
import './style.css'
import './pages.css'
const Cinema = lazy(() => import('./Cinema').then((m) => ({ default: m.Cinema })))
const Products = lazy(() =>
  import('./Catalogue').then((m) => ({
    default: () =>
      variant ? <m.SpecPage id={variant} /> : family ? <m.FamilyPage f={family} /> : <m.Catalogue />,
  })),
)
const Info = lazy(() =>
  import('./Company').then((m) => ({
    default: () => {
      switch (route) {
        case 'contact':
          return <m.Contact />
        case 'about':
          return <m.About />
        case 'certificates':
          return <m.Documents />
        case 'careers':
          return <m.Careers />
        case 'inquiry':
          return <m.Inquiry />
        case 'news':
        case 'media':
          return <m.News />
        case 'materials':
          return <m.Materials />
        default:
          return (
            <section className="section editorial">
              <h1>
                Page not found<em>.</em>
              </h1>
              <a className="action" href="/">
                Return home
              </a>
            </section>
          )
      }
    },
  })),
)
const [route, fid, variant] = location.pathname.split('/').slice(1)
const family = byId(fid)
const home = !route
const category = route === 'lids' ? 'Lids' : route === 'cans' ? 'Cans' : ''
if (!home)
  document.title = [
    variant?.toUpperCase(),
    family?.name || route.charAt(0).toUpperCase() + route.slice(1),
    'Can Ends Group',
  ]
    .filter(Boolean)
    .join(' — ')
createRoot(document.getElementById('root')!).render(
  <div id="top">
    <Header home={home} />
    <main id="main" className={home ? 'home' : 'page'} ref={watchSections}>
      {home ? (
        <>
          <Suspense
            fallback={
              <div className="prelude">
                <picture>
                  <source media="(max-aspect-ratio:104/100)" srcSet="/mobile.webp" />
                  <img className="poster" src="/hero.webp" alt="Metal can" />
                </picture>
              </div>
            }
          >
            <Cinema />
          </Suspense>
          <Range />
          <ContactStrip />
        </>
      ) : (
        <Suspense
          fallback={
            <div className="loading" role="status">
              Loading…
            </div>
          }
        >
          {category && !fid ? (
            <>
              <Range category={category} />
              <ContactStrip />
            </>
          ) : category || route === 'catalogue' ? (
            <Products />
          ) : (
            <Info />
          )}
        </Suspense>
      )}
    </main>
    <Footer />
  </div>,
)
