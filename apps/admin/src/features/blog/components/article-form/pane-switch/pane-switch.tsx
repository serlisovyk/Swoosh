import { Button } from '@swoosh/ui'
import { PANE_BUTTONS } from '../../../constants'
import type { PaneSwitchProps } from '../../../types'
import styles from './pane-switch.module.css'

export function PaneSwitch({ pane, onChange }: PaneSwitchProps) {
  return (
    <fieldset aria-label="View of the text" className={styles.switch}>
      {PANE_BUTTONS.map(({ pane: chosen, label }) => (
        <Button
          key={chosen}
          variant={chosen === pane ? 'black' : 'outline'}
          className={styles.button}
          aria-pressed={chosen === pane}
          onClick={() => onChange(chosen)}
        >
          {label}
        </Button>
      ))}
    </fieldset>
  )
}
