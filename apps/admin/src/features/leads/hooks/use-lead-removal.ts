import { useEffect, useRef, useState } from 'react'
import { useApolloClient } from '@apollo/client/react'
import { useLocation, useNavigate } from 'react-router'
import { API_FAILURE_CODE } from '@swoosh/shared'
import { toast } from '@swoosh/ui'
import { toApiFailure } from '@/shared/apollo'
import { readListHref } from '@/shared/record'
import { useDeleteLeadMutation } from '../queries'
import { LEAD_KINDS } from '../constants'
import type { LeadPartProps } from '../types'

export function useLeadRemoval({ kind, lead }: LeadPartProps) {
  const { __typename, id } = lead
  const client = useApolloClient()
  const navigate = useNavigate()
  const location = useLocation()
  const { deleteLead } = useDeleteLeadMutation({ kind, id })

  const [isSending, setIsSending] = useState(false)
  const isShownRef = useRef(false)

  useEffect(() => {
    isShownRef.current = true

    return () => {
      isShownRef.current = false
    }
  }, [])

  const { noun, listPath } = LEAD_KINDS[kind]

  async function leave(message: string) {
    const state: unknown = location.state

    toast.success(message)

    if (isShownRef.current) {
      await navigate(readListHref(state, listPath), { replace: true })
    }

    client.cache.evict({ id: client.cache.identify({ __typename, id }) })
    client.cache.gc()
  }

  async function remove() {
    setIsSending(true)

    try {
      await deleteLead()
      await leave(`The ${noun} is deleted`)
    } catch (error) {
      const { code, message } = toApiFailure(error)

      if (code === API_FAILURE_CODE.NOT_FOUND) {
        await leave(`The ${noun} was already deleted`)
      } else {
        toast.error(message)
      }
    }

    setIsSending(false)
  }

  return { isSending, remove }
}
