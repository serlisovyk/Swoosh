import {
  DESCRIPTION_PROBLEM,
  NOT_SENT_PROBLEM,
  SENDING_PROBLEM,
} from '../constants'
import type { DraftPhoto } from '../types'

export function findPhotoProblem({ failure, fileId, alt }: DraftPhoto) {
  if (failure) return NOT_SENT_PROBLEM

  if (!fileId) return SENDING_PROBLEM

  if (!alt.trim()) return DESCRIPTION_PROBLEM
}
