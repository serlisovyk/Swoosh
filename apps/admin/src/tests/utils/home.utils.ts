export function createAttentionAnswer(counts: Record<string, number> = {}) {
  const attention = {
    __typename: 'Attention',
    processingOrderCount: 0,
    failedRefundCount: 0,
    pendingReviewCount: 0,
    newIndividualOrderCount: 0,
    newContactRequestCount: 0,
    soldOutProductCount: 0,
    lowStockProductCount: 0,
    ...counts,
  }

  return { data: { attention } }
}
