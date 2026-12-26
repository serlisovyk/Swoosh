import type { SliderArrowsProps } from '@ui/types'
import { SliderArrow } from './slider-arrow'
import styles from '../slider.module.css'

export function SliderArrows({
  isRound,
  listId,
  stopCount,
  position,
  onStep,
}: SliderArrowsProps) {
  const className = isRound ? styles.roundArrow : styles.arrow

  return (
    <>
      <SliderArrow
        icon={isRound ? 'arrow-left' : 'move-left'}
        label="Previous slide"
        listId={listId}
        isAtEdge={position === 0}
        className={className}
        onClick={() => onStep(-1)}
      />
      <SliderArrow
        icon={isRound ? 'arrow-right' : 'move-right'}
        label="Next slide"
        listId={listId}
        isAtEdge={position === stopCount - 1}
        className={className}
        onClick={() => onStep(1)}
      />
    </>
  )
}
