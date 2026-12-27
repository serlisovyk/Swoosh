import type { SliderArrowsProps } from '@ui/types'
import { SliderArrow } from './slider-arrow'
import styles from '../slider.module.css'

export function SliderArrows({
  listId,
  stopCount,
  position,
  onStep,
}: SliderArrowsProps) {
  return (
    <>
      <SliderArrow
        icon="move-left"
        label="Previous slide"
        listId={listId}
        isAtEdge={position === 0}
        className={styles.arrow}
        onClick={() => onStep(-1)}
      />
      <SliderArrow
        icon="move-right"
        label="Next slide"
        listId={listId}
        isAtEdge={position === stopCount - 1}
        className={styles.arrow}
        onClick={() => onStep(1)}
      />
    </>
  )
}
