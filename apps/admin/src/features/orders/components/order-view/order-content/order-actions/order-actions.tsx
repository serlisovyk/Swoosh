import { useId, useState } from 'react'
import { Button, useOpen } from '@swoosh/ui'
import { useIsAdmin, useIsGuest } from '@/shared/session'
import { toOrderActions } from '../../../../utils'
import { ORDER_ACTION, ORDER_ACTION_TEXTS } from '../../../../constants'
import type { OrderAction, OrderActionsProps } from '../../../../types'
import { OrderActionDialog } from './order-action-dialog'
import styles from './order-actions.module.css'

export function OrderActions({ order, onAnswer }: OrderActionsProps) {
  const reasonId = useId()
  const isGuest = useIsGuest()
  const isAdmin = useIsAdmin()
  const { isOpen, open, close } = useOpen()

  const [action, setAction] = useState<OrderAction>(ORDER_ACTION.COMPLETE)

  const actions = toOrderActions(order, isGuest || isAdmin)
  const hasActions = actions.length > 0
  const describedBy = isGuest ? reasonId : undefined

  function handlePress(pressed: OrderAction) {
    setAction(pressed)
    open()
  }

  return (
    <>
      {hasActions && (
        <div className={styles.actions}>
          {isGuest && (
            <p id={reasonId} className={styles.reason}>
              A guest can not change an order.
            </p>
          )}
          {actions.map((offered) => (
            <Button
              key={offered}
              variant="outline"
              disabled={isGuest}
              aria-describedby={describedBy}
              onClick={() => handlePress(offered)}
            >
              {ORDER_ACTION_TEXTS[offered].label}
            </Button>
          ))}
        </div>
      )}
      {!isGuest && (
        <OrderActionDialog
          order={order}
          action={action}
          isOpen={isOpen}
          onClose={close}
          onAnswer={onAnswer}
        />
      )}
    </>
  )
}
