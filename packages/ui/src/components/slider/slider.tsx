'use client'

import { Children, useId } from 'react'
import { useSlider } from '@ui/hooks'
import { joinClassNames } from '@ui/utils'
import type { SliderProps } from '@ui/types'
import { SliderArrow } from './slider-arrow'
import styles from './slider.module.css'

export function Slider({
  'aria-label': label,
  heading,
  hasArrows = true,
  hasDashes = false,
  className,
  children,
}: SliderProps) {
  const listId = useId()
  const slides = Children.toArray(children)
  const { listRef, stopCount, position, measure, step } = useSlider(
    slides.length,
  )

  const isFitting = stopCount === 1
  const canMove = stopCount > 1
  const shouldShowArrows = hasArrows && canMove
  const shouldShowDashes = hasDashes && canMove
  const shouldShowHeader = Boolean(heading) || shouldShowArrows

  return (
    <div className={joinClassNames(styles.slider, className)}>
      {shouldShowHeader && (
        <div className={styles.header}>
          {heading && <div className={styles.heading}>{heading}</div>}
          {shouldShowArrows && (
            <div className={styles.arrows}>
              <SliderArrow
                icon="move-left"
                label="Previous slide"
                listId={listId}
                isAtEdge={position === 0}
                onClick={() => step(-1)}
              />
              <SliderArrow
                icon="move-right"
                label="Next slide"
                listId={listId}
                isAtEdge={position === stopCount - 1}
                onClick={() => step(1)}
              />
            </div>
          )}
        </div>
      )}
      <div className={styles.viewport}>
        <ul
          ref={listRef}
          id={listId}
          className={styles.list}
          aria-label={label}
          tabIndex={isFitting ? undefined : 0}
          data-fits={isFitting || undefined}
          onScroll={measure}
        >
          {Children.map(slides, (slide) => (
            <li className={styles.slide}>{slide}</li>
          ))}
        </ul>
        {shouldShowDashes && (
          <div className={styles.dashes} aria-hidden>
            {Array.from({ length: stopCount }, (_, stop) => (
              <span
                key={stop}
                className={styles.dash}
                data-current={stop === position || undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
