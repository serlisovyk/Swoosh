export const CATALOG_SLUGS = `query ($input: ProductsInput!) {
  products(input: $input) {
    total
    items { slug }
  }
}`
