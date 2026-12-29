import { LinkTabs } from '@/shared/list'
import { LEAD_KIND, LEAD_KINDS } from '../../../constants'
import type { LeadKindTabsProps } from '../../../types'

export function LeadKindTabs({ kind }: LeadKindTabsProps) {
  const tabs = Object.values(LEAD_KIND).map((offered) => {
    const { tabLabel, listPath } = LEAD_KINDS[offered]

    return {
      label: tabLabel,
      href: listPath,
      isCurrent: offered === kind,
      count: undefined,
    }
  })

  return <LinkTabs aria-label="Kind of request" tabs={tabs} />
}
