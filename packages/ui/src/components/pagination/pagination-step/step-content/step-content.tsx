import { Icon } from '@ui/components/icon'
import type { StepContentProps } from '@ui/types'
import styles from '../../pagination.module.css'

export function StepContent({ label }: StepContentProps) {
  return (
    <>
      {label === 'Back' && <Icon name="arrow-left" />}
      <span className={styles.word}>{label}</span>
      {label === 'Next' && <Icon name="arrow-right" />}
    </>
  )
}
