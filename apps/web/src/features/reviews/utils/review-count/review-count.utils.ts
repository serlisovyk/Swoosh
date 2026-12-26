export function formatReviewCount(count: number) {
  if (count === 1) return '1 review'

  return `${count} reviews`
}
