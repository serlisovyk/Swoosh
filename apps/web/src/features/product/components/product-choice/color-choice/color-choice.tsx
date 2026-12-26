'use client'

import { useId } from 'react'
import type { ColorChoiceProps } from '../../../types'
import { ColorOption } from './color-option'
import styles from './color-choice.module.css'

export function ColorChoice({
  colors,
  chosenColor,
  onChoose,
}: ColorChoiceProps) {
  const groupName = useId()

  return (
    <fieldset className={styles.group}>
      <legend className={styles.caption}>Colors:</legend>
      <div className={styles.options}>
        {colors.map((color) => (
          <ColorOption
            key={color.name}
            color={color}
            groupName={groupName}
            isChosen={color.name === chosenColor?.name}
            onChoose={onChoose}
          />
        ))}
        <span className={styles.name} aria-hidden="true">
          {chosenColor?.name}
        </span>
      </div>
    </fieldset>
  )
}
