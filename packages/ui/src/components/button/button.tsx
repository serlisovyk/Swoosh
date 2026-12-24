import { joinClassNames } from '@ui/utils'
import type { ButtonProps } from '@ui/types'
import { ButtonContent } from './button-content'
import styles from './button.module.css'

export function Button({
  variant = 'black',
  icon,
  className,
  children,
  ...buttonProps
}: ButtonProps) {
  return (
    <button
      {...buttonProps}
      type={buttonProps.type ?? 'button'}
      className={joinClassNames(styles.button, styles[variant], className)}
    >
      <ButtonContent icon={icon}>{children}</ButtonContent>
    </button>
  )
}
