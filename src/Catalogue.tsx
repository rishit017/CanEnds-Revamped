import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronRight, Search, X } from 'lucide-react'
import records from './catalogue.json'
import { families, byId, productPath, type Family } from './products'
import { ContactStrip } from './Shell'
import { FamilyFilm } from './FamilyFilm'
type Record = (typeof records)[number]
const to = (r: Record) => productPath(byId(r.family)!) + '/' + r.id
const typesOf = (f: Family) =>
  f.types || [...new Set(records.filter((r) => r.family === f.id).map((r) => r.type))]
const ask = (name: string) => '/inquiry?product=' + encodeURIComponent(name)
const label = (r: Record) => r.model + (r.size ? ' · ' + r.size : '')
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
const modelName = (r: Record) =>
  [byId(r.family)?.name, r.type, label(r)].filter((v, i, a) => a.indexOf(v) === i).join(' / ')
function Crumbs({ f, sub }: { f: Family; sub?: string }) {
  return (
    <nav className="trail" aria-label="Breadcrumb">
      <a href="/catalogue">Catalogue</a>
      <ChevronRight />
      <a href={'/' + f.category.toLowerCase()}>{f.category}</a>
      {sub && (
        <>
          <ChevronRight />
          <a href={productPath(f)}>{f.name}</a>
          <ChevronRight />
          <a href={productPath(f) + '#' + slug(sub)}>{sub}</a>
        </>
      )}
    </nav>
  )
}
function Rows({ items, detail = false }: { items: Record[]; detail?: boolean }) {
  return (
    <div className={'rows ' + (detail ? 'detail' : '')}>
      {items.map((item) => (
        <a href={to(item)} key={item.id}>
          <img loading="lazy" src={item.photo} alt="" width="65" height="65" />
          <div>
            <strong>{item.model}</strong>
            <span>{item.size}</span>
          </div>
          {detail && (
            <div>
              <b>{byId(item.family)?.name}</b>
              <span>{item.type}</span>
            </div>
          )}
          <span className="row-action">
            {item.tables.length ? 'Specifications' : 'Inquire'} <ArrowUpRight size={17} />
          </span>
        </a>
      ))}
    </div>
  )
}
export function Catalogue() {
  const q = new URLSearchParams(location.search)
  const [filter, set] = useState(q.get('family') || '')
  const [type, setType] = useState(q.get('type') || '')
  const [query, search] = useState(q.get('q') || '')
  const family = byId(filter)
  const types = family ? typesOf(family) : []
  const result = useMemo(() => {
    const normal = (s: string) => s.toLowerCase().replace(/[^a-z0-9.]/g, '')
    const words = query.trim().split(/\s+/).map(normal)
    return records.filter((r) => {
      const text = normal(modelName(r) + ' ' + r.material)
      return (
        (!filter || filter === r.family) && (!type || type === r.type) && words.every((w) => text.includes(w))
      )
    })
  }, [filter, type, query])
  useEffect(() => {
    const q = new URLSearchParams()
    if (filter) q.set('family', filter)
    if (type) q.set('type', type)
    if (query) q.set('q', query)
    history.replaceState(null, '', location.pathname + (q.size ? '?' + q : ''))
  }, [query, type, filter])
  const unlisted = families.filter(
    (f) =>
      !records.some((r) => f.id === r.family) &&
      (!filter || filter === f.id) &&
      (f.name + ' ' + f.summary).toLowerCase().includes(query.toLowerCase().trim()),
  )
  return (
    <div className="section catalogue">
      <div className="micro">
        <i />
        Lids and cans
      </div>
      <h1>
        Product catalogue<em>.</em>
      </h1>
      <div className="filters">
        <label>
          <Search size={20} />
          <input
            type="search"
            aria-label="Search model, size or material"
            placeholder="Search model, size or material"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <select
          value={filter}
          aria-label="Product family"
          onChange={(e) => {
            set(e.target.value)
            setType('')
          }}
        >
          <option value="">All families</option>
          {['Lids', 'Cans'].map((c) => (
            <optgroup label={c} key={c}>
              {families
                .filter((f) => f.category === c)
                .map((f) => (
                  <option value={f.id} key={f.id}>
                    {f.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <select
          value={type}
          aria-label="Product subtype"
          disabled={types.length < 2}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="">All subtypes</option>
          {types.map((t) => (
            <option value={t} key={t}>
              {t}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            set('')
            setType('')
            search('')
          }}
        >
          <X size={16} /> Reset
        </button>
      </div>
      <div className="results">
        <span aria-live="polite">{result.length + unlisted.length} results</span>
        {family ? (
          <a href={productPath(family)}>
            Family overview <ArrowUpRight size={17} />
          </a>
        ) : (
          <a href="/materials">
            Materials <ArrowUpRight size={17} />
          </a>
        )}
      </div>
      {unlisted.map((f) => (
        <a key={f.id} href={productPath(f)} className="unlisted">
          <img src={'/models/' + f.id + '.webp'} width="64" height="56" alt="" />
          <b>{f.name}</b>
          <span>Sizes by inquiry</span>
          <ArrowRight size={18} />
        </a>
      ))}
      <Rows items={result} detail />
      {!result.length && !unlisted.length && (
        <p className="empty">
          No matching products. Try another size or <a href={ask(query)}>contact the team</a>.
        </p>
      )}
    </div>
  )
}

export function FamilyPage({ f }: { f: Family }) {
  const types = typesOf(f)
  const groups = types.length ? types : [f.name]
  const items = records.filter((item) => item.family === f.id)
  const [active, select] = useState(groups[0])
  const featured = items.find((item) => item.type === active)
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView()
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.subtype'))
    const update = () => {
      const current = sections.filter((node) => node.getBoundingClientRect().top < innerHeight * 0.42).at(-1)
      select(current?.dataset.name || groups[0])
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <>
      <FamilyFilm
        family={f}
        groups={groups}
        links={groups.map((g) => '#' + slug(g))}
        hasSizes={!!items.length}
      >
        <section className="family-intro section">
          <div>
            <Crumbs f={f} />
            <h1>
              {f.name}
              <em>.</em>
            </h1>
            <p>{f.summary}</p>
            <a className="action" href={'#' + slug(groups[0])}>
              {items.length ? 'Browse sizes' : 'Product details'} <ArrowDown />
            </a>
          </div>
          <figure>
            <img src={'/models/' + f.id + '.webp'} alt={f.name + ' illustration'} width="900" height="800" />
          </figure>
        </section>
      </FamilyFilm>
      <section className="family-body section">
        <aside>
          <div className="micro">
            <i />
            {items.length ? 'Product index' : 'Product details'}
          </div>
          {groups.map((g) => (
            <a href={'#' + slug(g)} key={g} aria-current={active === g ? 'location' : undefined}>
              {g}
              <ArrowDown size={15} />
            </a>
          ))}
          <a href={ask(f.name)}>
            Product inquiry <ArrowUpRight size={16} />
          </a>
          {featured && (
            <figure className="sub-preview" key={active}>
              <img src={featured.photo} alt={modelName(featured)} />
              <figcaption>
                {active} · {featured.model}
              </figcaption>
            </figure>
          )}
        </aside>
        <div>
          {groups.map((g) => {
            const models = items.filter((r) => r.type === g)
            return (
              <section id={slug(g)} data-name={g} key={g} className="subtype">
                <div className="sub-head">
                  <h2>
                    {g}
                    <em>.</em>
                  </h2>
                  {models.length > 0 && <img src={models[0].photo} loading="lazy" alt="" />}
                </div>
                {models.length ? (
                  <>
                    <p className="fine">
                      {f.id === 'drink'
                        ? 'Capacity, body and neck'
                        : g === 'Beverage packaging sheets'
                          ? 'Opening specifications'
                          : 'Model and nominal size'}
                    </p>
                    <Rows items={models} />
                  </>
                ) : (
                  <>
                    <img
                      className="published"
                      loading="lazy"
                      src={'/assets/' + (g === '2PC Cans' ? 'fish' : f.id) + '.webp'}
                      alt={
                        g === '2PC Cans'
                          ? 'Two-piece fish can example'
                          : 'Can Ends catalogue photograph of ' + f.name
                      }
                    />
                    <p>
                      {g === '2PC Cans'
                        ? 'The body and base form a single piece with a separate top end. '
                        : g === '3PC Cans'
                          ? 'The body joins a separate top and bottom end. '
                          : ''}
                      Individual dimensions and lacquer options are available by inquiry.
                    </p>
                    <a href={ask(g)} className="action primary">
                      Inquire about {g} <ArrowUpRight />
                    </a>
                  </>
                )}
              </section>
            )
          })}
          <a className="inline-link" href={f.source} target="_blank" rel="noreferrer">
            Official product page <ArrowUpRight />
          </a>
        </div>
      </section>
      <ContactStrip />
    </>
  )
}
export function SpecPage({ id }: { id: string }) {
  const r = records.find((x) => x.id === id)
  if (!r) return <Catalogue />
  const f = byId(r.family)!
  const sheet = r.type === 'Beverage packaging sheets'
  const heading = f.id === 'drink' ? 'Beverage Can' : f.name
  return (
    <section className="section spec">
      <Crumbs f={f} sub={r.type} />
      <div className="spec-layout">
        <figure>
          <a href={r.photo} target="_blank" rel="noreferrer">
            <img alt={modelName(r)} src={r.photo} />
          </a>
          <figcaption>
            Can Ends catalogue image <ArrowUpRight size={14} />
          </figcaption>
        </figure>
        <div>
          <div className="micro">
            <i />
            {heading}
          </div>
          <h1 className={sheet ? 'long' : ''}>
            {r.model}
            <em>.</em>
          </h1>
          <dl>
            {r.size && (
              <>
                <dt>{f.id === 'drink' ? 'Format' : 'Nominal size'}</dt>
                <dd>{r.size}</dd>
              </>
            )}
            <dt>Material</dt>
            <dd>{r.material || 'Confirm with Can Ends'}</dd>
            {r.tables
              .flatMap((x) => x.rows)
              .filter((row) => row[1]?.includes('Lacquer'))
              .map((row) => (
                <div key={row[1]} className="lacquer">
                  <dt>{row[1]}</dt>
                  <dd>{row[2]}</dd>
                </div>
              ))}
            {!sheet && (
              <>
                <dt>Lacquer</dt>
                <dd>By inquiry</dd>
              </>
            )}
          </dl>
          {r.note && <p className="note">{r.note}</p>}
          <a className="action primary" href={ask(modelName(r))}>
            Inquire about this product <ArrowUpRight />
          </a>
          {r.tables.length === 0 ? (
            <p className="note">
              There is no individual specification linked for this size. Request the current sheet from Can
              Ends.
            </p>
          ) : (
            <div className="tables">
              {r.tables.map((s, i) => (
                <section key={i}>
                  <h2>{s.title}</h2>
                  <div className="tablebox" tabIndex={0} role="region" aria-label={s.title}>
                    <table className={s.columns.length > 3 ? 'wide-sheet' : ''}>
                      <thead>
                        <tr>
                          {s.columns.map((c, i) => (
                            <th key={i} scope="col">
                              {c === 'Specification+Tolerances' ? (
                                <>
                                  Specification
                                  <wbr />+<wbr />
                                  Tolerances
                                </>
                              ) : (
                                c
                              )}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {s.rows.map((row, j) => (
                          <tr key={j}>
                            {s.columns.map((col, k) => (
                              <td data-heading={col} key={k}>
                                {row[k]}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
              <p className="fine">
                Values and units follow the published sheets. Confirm any unlabelled units and current
                tolerances before ordering.
              </p>
            </div>
          )}
          <a className="inline-link" href={r.source} target="_blank" rel="noreferrer">
            {r.tables.length ? 'Original specification' : 'Original size list'} <ArrowUpRight />
          </a>
        </div>
      </div>
    </section>
  )
}
