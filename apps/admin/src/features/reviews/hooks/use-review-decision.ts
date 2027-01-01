import { useState, type MouseEvent } from 'react'
import { toast } from '@swoosh/ui'
import { usePublishReviewMutation, useRejectReviewMutation } from '../queries'
import { readDecisionFailure } from '../utils'
import { DECISION_OUTCOME, DECISION_TEXTS, REVIEW_DECISION } from '../constants'
import type {
  DecisionOutcome,
  ReviewCardData,
  ReviewDecision,
  ReviewDecisionParts,
} from '../types'

export function useReviewDecision(
  { id, version }: ReviewCardData,
  { reload, onSend, onGone, onChanged }: ReviewDecisionParts,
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

  async function pressDecision(
    event: MouseEvent<HTMLButtonElement>,
    decision: ReviewDecision,
  ) {
    const card = event.currentTarget.closest('article')
    const neighbour = card?.nextElementSibling ?? card?.previousElementSibling

    onSend()

    const outcome = await decide(decision)

    const isDecided = outcome === DECISION_OUTCOME.DECIDED
    const isDeleted = outcome === DECISION_OUTCOME.FAILED && !card?.isConnected
    const isChanged = outcome === DECISION_OUTCOME.CHANGED

    if (isDecided || isDeleted) onGone(neighbour)
    if (isChanged && card?.isConnected) await onChanged()
  }

  return { sentDecision, pressDecision }
}
