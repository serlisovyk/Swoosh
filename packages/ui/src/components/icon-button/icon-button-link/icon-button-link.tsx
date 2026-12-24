import { joinClassNames } from '@ui/utils'
import type { IconButtonLinkProps } from '@ui/types'
import { IconButtonContent } from '../icon-button-content'
import styles from '../icon-button.module.css'

export function IconButtonLink({
  as: Link = 'a',
  icon,
  count = 0,
  className,
  ...linkProps
}: IconButtonLinkProps) {
  return (
    <Link
      {...linkProps}
      className={joinClassNames(styles.iconButton, className)}
    >
      <IconButtonContent icon={icon} count={count} />
    </Link>
  )
}
