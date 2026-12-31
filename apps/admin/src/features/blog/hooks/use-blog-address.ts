import { useListAddress } from '@/shared/list'
import { readTopic } from '../utils'
import { NO_ARTICLE_FILTERS, TOPIC_PARAMETER } from '../constants'

export function useBlogAddress() {
  const { searchParams, page, getPageHref, change } = useListAddress()

  const topic = readTopic(searchParams)

  function changeTopic(value: string) {
    change({ [TOPIC_PARAMETER]: value })
  }

  function clear() {
    change(NO_ARTICLE_FILTERS)
  }

  return { topic, page, getPageHref, changeTopic, clear }
}
