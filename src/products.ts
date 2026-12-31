export type Family = {
  id: string
  name: string
  summary: string
  types?: string[]
  category: 'Lids' | 'Cans'
  source: string
}
export const site = 'https://www.canends.com/'
const lid = (id: string, name: string, summary: string, url: string): Family => ({
  id,
  name,
  summary,
  source: site + url + '.php',
  category: 'Lids',
})
const can = (id: string, name: string, summary: string, types?: string[]): Family => ({
  id,
  name,
  summary,
  types,
  source: site + (id === 'drink' ? 'beverage-can' : 'cans') + '.php',
  category: 'Cans',
})
export const families: Family[] = [
  lid(
    'easy',
    'Easy Open Ends',
    'Round, rectangular and oval full apertures, plus pour openings. Compare tinplate, TFS and aluminium options.',
    'easy-open-ends',
  ),
  lid(
    'peel',
    'Peel Off Ends',
    'A peelable panel with a lift tab. Browse eight nominal sizes and compare the published pull and curl specifications.',
    'peel-off-ends',
  ),
  lid(
    'beverage',
    'Beverage Ends',
    'Aluminium ends with Ring Pull Tab and Stay On Tab options. Find opening styles and matching can specifications.',
    'bev-ends',
  ),
  lid(
    'lever',
    'Penny Lever Ends',
    'A recessed lid sits inside a separate ring. Selected sizes include dimensions for both pieces.',
    'penny-lever-ends',
  ),
  lid(
    'sanitary',
    'Sanitary Ends',
    'Tinplate and TFS ends with a formed centre panel. Compare curl dimensions, countersink depth and end weight.',
    'sanitary-ends',
  ),
  lid(
    'irregular',
    'Irregular Easy Open Ends',
    'Shaped ends with a pull tab. Share your required outline, size and lacquer with the team.',
    'components',
  ),
  can(
    'general',
    '2PC & 3PC Cans',
    'Two-piece cans combine the body and base. Three-piece cans use a separate base, body and top end.',
    ['2PC Cans', '3PC Cans'],
  ),
  can(
    'fish',
    'Fish Cans',
    'Two-piece cans for fish packaging. Ask about available sizes, lacquer and metal thickness.',
  ),
  can(
    'dingey',
    'Dingey Cans',
    'Shaped cans with rounded corners and fluted walls. Specify the required size, lacquer and thickness.',
  ),
  can(
    'round',
    'Rounded Cans',
    'Round, open-top bodies in a range of sizes. Contact the team to confirm the finish and wall thickness.',
  ),
  can(
    'drink',
    'Beverage Cans',
    'Beverage packaging for soft drinks, energy drinks and beer. Compare four sizes from 185 to 500 ml.',
  ),
]
export const byId = (id: string) => families.find((f) => f.id === id)
export const productPath = (f: Family) => '/' + f.category.toLowerCase() + '/' + f.id
export const parts = [
  {
    name: 'Easy open end',
    summary: 'The ring pull lifts the scored panel. A rolled edge meets the upper flange of the body.',
    label: 'Full aperture',
    link: '/lids/easy',
  },
  {
    name: 'Can body',
    summary:
      'Horizontal ribs run around the cylindrical wall. The top and bottom remain open until the ends are seamed in place.',
    label: 'Three-piece construction',
    link: '/cans/general',
  },
  {
    name: 'Bottom end',
    summary:
      'A formed metal panel closes the base. The curl around its edge joins the lower flange of the can body.',
    label: 'Sanitary end',
    link: '/lids/sanitary',
  },
]
