import { useState, type ReactNode } from 'react'
import { ArrowUpRight, Download, Mail, ExternalLink } from 'lucide-react'
import { ContactStrip } from './Shell'
import { site } from './products'
import photos from './gallery.json'
const external = { target: '_blank', rel: 'noreferrer' }
const application = 'https://forms.gle/twkbc7X8PK6xwKsf9'

function Heading({ title, kicker, children }: { title: string; kicker: string; children?: ReactNode }) {
  return (
    <div className="intro">
      <div className="micro">
        <i />
        {kicker}
      </div>
      <h1>
        {title}
        <em>.</em>
      </h1>
      {children}
    </div>
  )
}
export function About() {
  return (
    <>
      <section className="section editorial">
        <Heading title="Can Ends Group" kicker="About us">
          <p>Metal cans, ends and materials for food and beverage packaging.</p>
        </Heading>
        <img className="banner" src="/assets/company.webp" alt="Close-up of a can opening" />
        <div className="essay">
          <h2>
            Our history<em>.</em>
          </h2>
          <div>
            <p>
              The group began in India in the 1960s, supplying paper to the printing industry. As printing
              technology changed, the business moved into paper and board packaging.
            </p>
            <p>
              In 2007 the group expanded into metal cans and components. The business began in Hong Kong,
              exporting from China to South-East Asia and India.
            </p>
            <p>
              Can Ends FZE was established in the UAE to serve customers in the Middle East and North Africa.
              The group also lists representatives in Spain, Greece and Russia.
            </p>
          </div>
        </div>
        <div className="essay">
          <h2>
            Food packaging<em>.</em>
          </h2>
          <div>
            <p>
              The range serves dairy products, sweets and desserts, cooked foods and curries, fruits and
              vegetables, pulps, juices, still beverages, beans, lentils, fish and meat products.
            </p>
            <a className="inline-link" href="/catalogue">
              Browse products <ArrowUpRight />
            </a>
          </div>
        </div>
        <div className="essay">
          <h2>
            Directors<em>.</em>
          </h2>
          <div>
            <p>
              Himanshu Gupta
              <br />
              Rishab Gupta
            </p>
            <a className="inline-link" href="/assets/brochure.pdf" download>
              Download brochure <Download />
            </a>
          </div>
        </div>
      </section>
      <ContactStrip />
    </>
  )
}
export function Materials() {
  return (
    <>
      <section className="section editorial">
        <Heading title="Materials" kicker="Sheets and coils">
          <p>Tinplate and TFS for metal packaging.</p>
        </Heading>
        <div className="material-grid">
          <img src="/assets/material5.webp" alt="A coil of sheet metal" />
          <img src="/assets/material6.webp" alt="Formed can ends" />
        </div>
        <div className="essay">
          <h2>
            Tinplate & TFS<em>.</em>
          </h2>
          <div>
            <p>
              Both materials are listed in sheet and coil form. Ask the team to confirm the grade, gauge,
              finish and dimensions for your application.
            </p>
            <a className="action primary" href="/inquiry?product=Tinplate%20and%20TFS">
              Request specifications <ArrowUpRight />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
export function Documents() {
  const docs = [
    ['iso', 'ISO 9001:2015'],
    ['fssc', 'FSSC 22000 (Version 6.0)'],
    ['haccp', 'HACCP'],
  ]
  return (
    <section className="section editorial">
      <Heading title="Certificates" kicker="Company documents">
        <p>View the scans published by Can Ends. Contact the team to confirm current status and scope.</p>
      </Heading>
      <div className="docs">
        {docs.map(([id, name]) => (
          <a key={id} href={'/assets/' + id + '.jpg'} {...external}>
            <img src={'/assets/' + id + '.jpg'} alt={name + ' certificate'} />
            <strong>
              {name}
              <ArrowUpRight />
            </strong>
          </a>
        ))}
      </div>
      <div className="essay">
        <h2>
          Company brochure<em>.</em>
        </h2>
        <div>
          <a className="action" href="/assets/brochure.pdf" download>
            Download PDF <Download />
          </a>{' '}
          <a className="inline-link" href={site + 'certificate.php'} {...external}>
            Original documents <ExternalLink />
          </a>
        </div>
      </div>
    </section>
  )
}
export function News() {
  const titles = [...new Set(photos.map((s) => s.title))].reverse()
  const [group, set] = useState('METPACK & INTERPACK 2023')
  const images = photos.filter((s) => s.title === group)
  return (
    <section className="section editorial">
      <Heading title="News & Media" kicker="The archive" />
      <div className="essay feature">
        <img src="/assets/media0.webp" alt="Can Ends Group at the 2019 event in Dubai" />
        <div>
          <div className="micro">
            <i />
            Dubai · October 2019
          </div>
          <h2>
            Gulfood Manufacturing<em>.</em>
          </h2>
          <p>
            Can Ends Group exhibited at the Dubai fair for the fifth consecutive year, meeting buyers and
            discussing demand for food and beverage packaging across the region.
          </p>
          <a className="inline-link" href={site + 'media.php'} {...external}>
            Read the original report <ArrowUpRight />
          </a>
        </div>
      </div>
      <div className="archive">
        <label>
          Event gallery
          <select value={group} onChange={(e) => set(e.target.value)}>
            {titles.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div className="gallery">
          {images.map(({ photo, title }, i) => (
            <a href={photo} key={photo + i} {...external}>
              <img loading="lazy" src={photo} alt={title + ' — photo ' + (i + 1)} />
            </a>
          ))}
        </div>
        <a className="inline-link" href={site + images[0].page + '.php'} {...external}>
          Original archive <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}
export function Contact() {
  return (
    <section className="section editorial">
      <Heading title="Contact us" kicker="Can Ends Group">
        <a className="action primary" href="/inquiry">
          Product inquiry <ArrowUpRight />
        </a>
      </Heading>
      <div className="essay">
        <h2>
          Headquarters<em>.</em>
        </h2>
        <div>
          <p>
            Y-58, SAIF Suites
            <br />
            Sharjah, United Arab Emirates
          </p>
          <a className="inline-link" href="tel:+971509787008">
            +971 509787008
          </a>
        </div>
      </div>
      <div className="locations">
        {[
          ['India', 'Canends India Pvt Ltd.'],
          ['Dubai', 'Canends FZE'],
          ['Hong Kong', 'Canends Packaging Pvt Ltd.'],
        ].map(([city, office]) => (
          <div key={city}>
            <h3>{city}</h3>
            <p>{office}</p>
          </div>
        ))}
      </div>
      <div className="essay">
        <h2>
          Group contacts<em>.</em>
        </h2>
        <div className="contacts">
          {['info', 'rgupta', 'sales02', 'ashish.srivastava'].map((s) => (
            <a key={s} href={'mailto:' + s + '@canends.com'}>
              {s}@canends.com <ArrowUpRight />
            </a>
          ))}
          {['+91 98188 88870', '+971 508367471', '+91 84481 90904'].map((n) => (
            <a href={'tel:' + n.replaceAll(' ', '')} key={n}>
              {n}
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
export function Careers() {
  return (
    <section className="section editorial">
      <Heading title="Careers" kicker="Can Ends Group" />
      <div className="essay">
        <h2>
          Vacancies<em>.</em>
        </h2>
        <div>
          <p>
            Use the group’s application form to share your details. Google may require sign-in to open the
            form.
          </p>
          <a href={application} {...external} className="action primary">
            Open application form <ArrowUpRight />
          </a>
          <p>
            Having trouble accessing the form? <a href="/contact">Contact Can Ends</a> for assistance.
          </p>
        </div>
      </div>
    </section>
  )
}
export function Inquiry() {
  const item = new URLSearchParams(location.search).get('product') || ''
  return (
    <section className="section inquiry">
      <Heading title="Product inquiry" kicker="Contact sales">
        <p>
          Prepare an email for <a href="mailto:info@canends.com">info@canends.com</a>. Your email app will
          open so you can review and send it.
        </p>
        <a href={site + 'canends-job.php'} {...external} className="inline-link">
          Use the official online form <ExternalLink />
        </a>
      </Heading>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const product = String(data.get('product')).trim()
          const body = [
            data.get('message'),
            '',
            'Product — ' + product,
            'Name — ' + data.get('name'),
            'Email — ' + data.get('email'),
            'Phone — ' + (data.get('phone') || ''),
          ].join('\n')
          location.href =
            'mailto:info@canends.com?subject=' +
            encodeURIComponent('Product inquiry — ' + product) +
            '&body=' +
            encodeURIComponent(body)
        }}
      >
        <label>
          Product or specification
          <input
            name="product"
            required
            defaultValue={item}
            maxLength={180}
            placeholder="Product, model or size"
          />
        </label>
        <label>
          Your name
          <input name="name" required autoComplete="name" maxLength={100} />
        </label>
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" maxLength={150} />
        </label>
        <label>
          Phone (optional)
          <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
        </label>
        <label>
          Message
          <textarea
            name="message"
            required
            rows={5}
            maxLength={1200}
            placeholder="Include the quantity, material, lacquer and destination if known."
          />
        </label>
        <button className="action primary" type="submit">
          Create email draft <Mail />
        </button>
      </form>
    </section>
  )
}
