export const PRODUCT_FIELDS = `
  id name slug description price oldPrice discountPercent material gender country releaseYear
  isHit isNew isWithdrawn
  category { name slug }
  colors { id name hex sizes { id size stock } }
`

export const CREATE_PRODUCT = `mutation ($input: ProductInput!) {
  createProduct(input: $input) { ${PRODUCT_FIELDS} }
}`

export const PRODUCT = `query ($slug: String!) {
  product(slug: $slug) { ${PRODUCT_FIELDS} }
}`

export const UPDATE_PRODUCT = `mutation ($id: ID!, $input: UpdateProductInput!) {
  updateProduct(id: $id, input: $input) { ${PRODUCT_FIELDS} }
}`

export const CHANGE_STOCK = `mutation ($input: StockInput!) {
  changeStock(input: $input) { id size stock }
}`

export const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000'

export const ADMIN_PRODUCT = `query ($id: ID!) {
  adminProduct(id: $id) { ${PRODUCT_FIELDS} publishedAt photos { alt state } }
}`

export const ADMIN_PRODUCTS_CSV = `query ($input: AdminProductsCsvInput!, $separator: CsvSeparator!) {
  adminProductsCsv(input: $input, separator: $separator)
}`

export const INSERT_PLAIN_PRODUCTS = `
  insert into products (
    name, slug, description, price, gender, category_id, is_hit, is_new,
    is_withdrawn
  )
  select 'Plain ' || number, 'plain-' || number, 'A pair', 9000, 'UNISEX',
    $2::uuid, false, false, true
  from generate_series(1, $1::int) as number
`

export const INSERT_PLAIN_SIZES = `
  with colors as (
    insert into product_colors (product_id, name, hex)
    select id, 'White', '#ffffff' from products where slug like 'plain-%'
    returning id
  )
  insert into product_sizes (color_id, size) select id, 42 from colors
`

export const AIR_MAX = {
  name: 'Air Max',
  slug: 'air-max',
  description: 'Light running shoes',
  price: 899_000,
  oldPrice: 1_199_000,
  material: 'Leather',
  gender: 'MEN',
  country: 'Vietnam',
  releaseYear: 2025,
  isHit: true,
  isNew: false,
  colors: [
    { name: 'White', hex: '#ffffff', sizes: [43, 42.5] },
    { name: 'Black', hex: '#000000', sizes: [42] },
  ],
}

export const PRODUCTS_CSV_HEADINGS = [
  'Name',
  'Address',
  'Category',
  'For',
  'State',
  'Color',
  'Size',
  'In stock',
  'Price',
  'Old price',
  'Material',
  'Country',
  'Release year',
].join(',')
