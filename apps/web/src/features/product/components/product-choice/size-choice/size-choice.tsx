import { useId } from 'react'
import type { SizeChoiceProps } from '../../../types'
import { SizeGuide } from '../../size-guide'
import { SizeOption } from './size-option'
import styles from './size-choice.module.css'

export function SizeChoice({ sizes, chosenSize, onChoose }: SizeChoiceProps) {
  const groupName = useId()

  return (
    <div className={styles.sizes}>
      <SizeGuide />
      <fieldset className={styles.group}>
        <legend className={styles.caption}>Size (EU):</legend>
        <div className={styles.options}>
          {sizes.map((size) => (
            <SizeOption
              key={size.id}
              size={size}
              groupName={groupName}
              isChosen={size.id === chosenSize?.id}
              onChoose={onChoose}
            />
          ))}
        </div>
      </fieldset>
    </div>
  )
}
