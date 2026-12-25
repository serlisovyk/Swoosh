export function foundFavorites(total: number, ...slugs: string[]): object {
  return {
    data: { favorites: { total, items: slugs.map((slug) => ({ slug })) } },
  }
}
