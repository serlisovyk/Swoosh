import { joinClassNames } from '@ui/utils'
import type { ButtonLinkProps } from '@ui/types'
import { ButtonContent } from '../button-content'
import styles from '../button.module.css'

export function ButtonLink({
  as: Link = 'a',
  variant = 'black',
  icon,
  className,
  children,
  ...linkProps
}: ButtonLinkProps) {
  return (
    <Link
      {...linkProps}
      className={joinClassNames(styles.button, styles[variant], className)}
    >
      <ButtonContent icon={icon}>{children}</ButtonContent>
    </Link>
  )
}
