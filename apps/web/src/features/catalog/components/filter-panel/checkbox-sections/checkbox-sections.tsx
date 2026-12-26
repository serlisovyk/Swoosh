'use client'

import { Accordion } from '@swoosh/ui'
import { useCatalogFilters } from '../../../hooks'
import { formatSelection } from '../../../utils'
import { CHECKBOX_GROUPS } from '../../../constants'
import type { FilterOptionsProps } from '../../../types'
import { CheckboxFilter } from '../../checkbox-filter'

export function CheckboxSections({ options }: FilterOptionsProps) {
  const { address } = useCatalogFilters()

  const offeredGroups = CHECKBOX_GROUPS.filter(
    (group) => options[group.list].length > 0,
  )

  const sections = offeredGroups.map((group) => ({
    id: group.list,
    title: `${group.title}: ${formatSelection(address[group.list], group.unit)}`,
    content: <CheckboxFilter group={group} options={options[group.list]} />,
  }))

  return <Accordion items={sections} />
}
