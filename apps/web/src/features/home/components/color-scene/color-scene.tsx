import Image from 'next/image'
import Link from 'next/link'
import { ButtonLink, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { COLOR_SCENES, SCENE_PICTURE_SIZE } from '../../constants'
import styles from './color-scene.module.css'

export function ColorScene() {
  return (
    <div className={styles.scene}>
      <div className={styles.content}>
        <div className={styles.pictures}>
          {COLOR_SCENES.map(({ color, picture }, index) => (
            <Image
              {...SCENE_PICTURE_SIZE}
              key={color}
              className={styles.picture}
              src={picture}
              alt=""
              aria-hidden
              data-color={color}
              sizes="(width >= 1280px) 760px, (width >= 768px) 62vw, (width >= 460px) 430px, 100vw"
              loading={index === 0 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'low'}
            />
          ))}
        </div>
        <div className={styles.about}>
          <Heading level={2} className={styles.title}>
            Pick your color
          </Heading>
          <p className={styles.text}>
            One light runner, three moods. Try them on the page, then find your
            size.
          </p>
          <fieldset className={styles.swatches} aria-label="Color">
            {COLOR_SCENES.map(({ color, name }, index) => (
              <span key={color} className={styles.swatch}>
                <input
                  type="radio"
                  name="scene"
                  className={styles.choice}
                  value={color}
                  aria-label={name}
                  defaultChecked={index === 0}
                />
              </span>
            ))}
          </fieldset>
          <ButtonLink as={Link} href={ROUTES.NEW} icon="arrow-right">
            Shop new in
          </ButtonLink>
        </div>
      </div>
    </div>
  )
}
