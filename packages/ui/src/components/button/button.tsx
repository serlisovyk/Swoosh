import { joinClassNames, preventDefault } from '@ui/utils'
import type { ButtonProps } from '@ui/types'
import { ButtonContent } from './button-content'
import styles from './button.module.css'

export function Button({
  variant = 'black',
  icon,
  isLoading = false,
  className,
  children,
  onClick,
  ...buttonProps
}: ButtonProps) {
  const handleClick = isLoading ? preventDefault : onClick

  return (
    <button
      {...buttonProps}
      type={buttonProps.type ?? 'button'}
      className={joinClassNames(styles.button, styles[variant], className)}
      aria-disabled={isLoading || undefined}
      aria-busy={isLoading || undefined}
      onClick={handleClick}
    >
      <ButtonContent icon={icon} isLoading={isLoading}>
        {children}
      </ButtonContent>
    </button>
  )
}
