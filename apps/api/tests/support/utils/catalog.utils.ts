export function foundProducts(...slugs: string[]): object {
  return {
    data: {
      products: {
        total: slugs.length,
        items: slugs.map((slug) => ({ slug })),
      },
    },
  }
}
