import { useState } from 'react'
import { toast } from '@swoosh/ui'
import { usePublishReviewMutation, useRejectReviewMutation } from '../queries'
import { readDecisionFailure } from '../utils'
import { DECISION_OUTCOME, DECISION_TEXTS, REVIEW_DECISION } from '../constants'
import type {
  DecisionOutcome,
  ReloadReviews,
  ReviewCardData,
  ReviewDecision,
} from '../types'

export function useReviewDecision(
  { id, version }: ReviewCardData,
  reload: ReloadReviews,
) {
  const { publishReview } = usePublishReviewMutation()
  const { rejectReview } = useRejectReviewMutation()

  const [sentDecision, setSentDecision] = useState<ReviewDecision>()

  function send(decision: ReviewDecision, readVersion: number) {
    const variables = { id, input: { version: readVersion } }

    if (decision === REVIEW_DECISION.PUBLISH) return publishReview(variables)

    return rejectReview(variables)
  }

  async function settle(
    decision: ReviewDecision,
    readVersion: number,
  ): Promise<DecisionOutcome> {
    try {
      await send(decision, readVersion)
    } catch (error) {
      const { isChanged, message } = readDecisionFailure(error)

      if (isChanged) return DECISION_OUTCOME.CHANGED

      toast.error(message)
      await reload()

      return DECISION_OUTCOME.FAILED
    }

    toast.success(DECISION_TEXTS[decision].done)
    await reload()

    return DECISION_OUTCOME.DECIDED
  }

  async function decide(decision: ReviewDecision) {
    if (sentDecision || version === undefined) return

    setSentDecision(decision)

    const outcome = await settle(decision, version)

    setSentDecision(undefined)

    return outcome
  }

  return { sentDecision, decide }
}
