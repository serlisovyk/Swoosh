'use client'

import { Children, useId } from 'react'
import { useSlider } from '@ui/hooks'
import { joinClassNames } from '@ui/utils'
import type { SliderProps } from '@ui/types'
import { SliderArrows } from './slider-arrows'
import { SliderDashes } from './slider-dashes'
import { SliderDots } from './slider-dots'
import styles from './slider.module.css'

export function Slider({
  'aria-label': label,
  heading,
  variant = 'line',
  hasArrows = true,
  hasDashes = false,
  className,
  children,
}: SliderProps) {
  const listId = useId()
  const slides = Children.toArray(children)

  const { listRef, stopCount, position, measure, step, goTo } = useSlider(
    slides.length,
  )

  const isFitting = stopCount === 1
  const canMove = stopCount > 1
  const shouldShowArrows = hasArrows && canMove
  const shouldShowDashes = hasDashes && canMove
  const isRound = variant === 'round'
  const shouldShowHeaderArrows = shouldShowArrows && !isRound
  const shouldShowHeader = Boolean(heading) || shouldShowHeaderArrows

  return (
    <div className={joinClassNames(styles.slider, className)}>
      {shouldShowHeader && (
        <div className={styles.header}>
          {heading && <div className={styles.heading}>{heading}</div>}
          {shouldShowHeaderArrows && (
            <div className={styles.arrows}>
              <SliderArrows
                isRound={isRound}
                listId={listId}
                stopCount={stopCount}
                position={position}
                onStep={step}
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
        {shouldShowDashes && isRound && (
          <SliderDots
            listId={listId}
            stopCount={stopCount}
            position={position}
            onSelect={goTo}
          />
        )}
        {shouldShowDashes && !isRound && (
          <SliderDashes stopCount={stopCount} position={position} />
        )}
      </div>
      {isRound && (
        <div className={styles.roundArrows}>
          {shouldShowArrows && (
            <SliderArrows
              isRound={isRound}
              listId={listId}
              stopCount={stopCount}
              position={position}
              onStep={step}
            />
          )}
        </div>
      )}
    </div>
  )
}
