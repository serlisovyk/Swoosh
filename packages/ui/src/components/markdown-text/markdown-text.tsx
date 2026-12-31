import type { ComponentProps } from 'react'
import Markdown from 'react-markdown'
import { startHeadingsAtTopLevel } from '@ui/utils'
import type { MarkdownTextProps } from '@ui/types'
import styles from './markdown-text.module.css'

export function MarkdownText({
  text,
  renderLink,
  renderPicture,
}: MarkdownTextProps) {
  function renderAnchor({ href, children }: ComponentProps<'a'>) {
    if (!href) return <span>{children}</span>

    return renderLink({ href, children })
  }

  function renderImage({ src }: ComponentProps<'img'>) {
    if (!src || typeof src !== 'string') return

    const picture = renderPicture(src)

    if (!picture) return

    return <span className={styles.picture}>{picture}</span>
  }

  return (
    <div className={styles.text}>
      <Markdown
        remarkPlugins={[startHeadingsAtTopLevel]}
        components={{ a: renderAnchor, img: renderImage }}
      >
        {text}
      </Markdown>
    </div>
  )
}
