import type { CatalogAddress, CatalogCategory, ChosenFilter } from '../../types'
import { formatDollars } from '../format-dollars'
import { toggleValue } from '../selection'

function listCategory(
  slug: string | undefined,
  categories: CatalogCategory[],
): ChosenFilter[] {
  const category = categories.find((offered) => offered.slug === slug)

  if (!category) return []

  const changes = { category: undefined }

  return [{ id: 'category', label: category.name, changes }]
}

function formatPriceRange({ minPrice, maxPrice }: CatalogAddress) {
  if (minPrice !== undefined && maxPrice !== undefined) {
    return `Price from ${formatDollars(minPrice)} to ${formatDollars(maxPrice)}`
  }

  if (minPrice !== undefined) return `Price from ${formatDollars(minPrice)}`

  if (maxPrice !== undefined) return `Price up to ${formatDollars(maxPrice)}`

  return
}

function listPrice(address: CatalogAddress): ChosenFilter[] {
  const label = formatPriceRange(address)

  if (!label) return []

  const changes = { minPrice: undefined, maxPrice: undefined }

  return [{ id: 'price', label, changes }]
}

export function listChosenFilters(
  address: CatalogAddress,
  categories: CatalogCategory[],
): ChosenFilter[] {
  const sizes = address.sizes.map((size) => ({
    id: `size-${size}`,
    label: `Size ${size}`,
    changes: { sizes: toggleValue(address.sizes, size) },
  }))

  const colors = address.colors.map((color) => ({
    id: `color-${color}`,
    label: color,
    changes: { colors: toggleValue(address.colors, color) },
  }))

  const materials = address.materials.map((material) => ({
    id: `material-${material}`,
    label: material,
    changes: { materials: toggleValue(address.materials, material) },
  }))

  return [
    ...listCategory(address.category, categories),
    ...listPrice(address),
    ...sizes,
    ...colors,
    ...materials,
  ]
}
