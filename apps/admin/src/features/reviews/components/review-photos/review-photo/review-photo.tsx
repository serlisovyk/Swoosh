import { Dialog, useOpen } from '@swoosh/ui'
import { usePhotoReload } from '../../../hooks'
import { LARGE_PHOTO_SIZES, UNREADY_PHOTO_TEXTS } from '../../../constants'
import type { ReviewPhotoProps } from '../../../types'
import styles from './review-photo.module.css'

export function ReviewPhoto({
  photo,
  number,
  author,
  onReload,
}: ReviewPhotoProps) {
  const { state, sizes } = photo

  const smallUrl = sizes[0]?.url ?? ''
  const largeUrl = sizes.at(-1)?.url ?? ''

  const { isOpen, open, close } = useOpen()
  const small = usePhotoReload(smallUrl, onReload)
  const large = usePhotoReload(largeUrl, onReload)

  function handleClose() {
    large.forgetTry()
    close()
  }

  const alt = `Photo ${number} of the review by ${author}`
  const srcSet = sizes.map(({ url, width }) => `${url} ${width}w`).join(', ')

  if (!smallUrl || small.isBroken) {
    return <span className={styles.tile}>{UNREADY_PHOTO_TEXTS[state]}</span>
  }

  return (
    <>
      <button type="button" className={styles.thumbnail} onClick={open}>
        <img
          src={smallUrl}
          alt={alt}
          loading="lazy"
          className={styles.cover}
          onError={small.handleError}
          onLoad={small.forgetTry}
        />
      </button>
      <Dialog title="Review photo" isWide isOpen={isOpen} onClose={handleClose}>
        {isOpen && large.isBroken && <p>{UNREADY_PHOTO_TEXTS[state]}</p>}
        {isOpen && !large.isBroken && (
          <img
            src={largeUrl}
            srcSet={srcSet}
            sizes={LARGE_PHOTO_SIZES}
            alt={alt}
            className={styles.whole}
            onError={large.handleError}
            onLoad={large.forgetTry}
          />
        )}
      </Dialog>
    </>
  )
}
