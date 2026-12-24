import { joinClassNames } from '@ui/utils'
import type { IconButtonProps } from '@ui/types'
import { IconButtonContent } from './icon-button-content'
import styles from './icon-button.module.css'

export function IconButton({
  icon,
  count = 0,
  className,
  ...buttonProps
}: IconButtonProps) {
  return (
    <button
      {...buttonProps}
      type={buttonProps.type ?? 'button'}
      className={joinClassNames(styles.iconButton, className)}
    >
      <IconButtonContent icon={icon} count={count} />
    </button>
  )
}
