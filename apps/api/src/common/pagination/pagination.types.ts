export interface Page<Item> {
  items: Item[]
  total: number
}

export interface PageWindow {
  limit: number
  offset: number
}
