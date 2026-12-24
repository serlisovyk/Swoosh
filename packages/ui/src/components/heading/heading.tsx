import { joinClassNames } from '@ui/utils'
import type { HeadingProps } from '@ui/types'
import styles from './heading.module.css'

export function Heading({
  level,
  isUppercase = false,
  className,
  children,
  ...props
}: HeadingProps) {
  const Tag = `h${level}` as const

  return (
    <Tag
      className={joinClassNames(
        styles.heading,
        styles[Tag],
        isUppercase ? styles.uppercase : undefined,
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}
