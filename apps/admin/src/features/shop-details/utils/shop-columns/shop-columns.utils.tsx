import type { TableColumn } from '@swoosh/ui'
import { StatusDot } from '@/shared/components'
import { ShopActions } from '../../components/shop-actions'
import type { ShopColumnsParts, ShopRow } from '../../types'

export function createShopColumns({
  shops,
  ...actions
}: ShopColumnsParts): TableColumn<ShopRow>[] {
  const openCount = shops.filter(({ isOpen }) => isOpen).length

  return [
    {
      id: 'name',
      header: 'Name',
      hasLongWords: true,
      renderCell: ({ name }) => name,
    },
    {
      id: 'address',
      header: 'Address',
      hasLongWords: true,
      renderCell: ({ address }) => address,
    },
    {
      id: 'hours',
      header: 'Opening hours',
      hasLongWords: true,
      renderCell: ({ openingHours }) => openingHours,
    },
    {
      id: 'state',
      header: 'State',
      renderCell: ({ isOpen }) => (
        <StatusDot tone={isOpen ? 'green' : 'grey'}>
          {isOpen ? 'Open' : 'Closed'}
        </StatusDot>
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      renderCell: (shop) => (
        <ShopActions
          {...actions}
          shop={shop}
          isOnlyOpen={shop.isOpen && openCount === 1}
        />
      ),
    },
  ]
}
