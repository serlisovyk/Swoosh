import Markdown from 'react-markdown'
import { createMarkdownComponents, startHeadingsAtTopLevel } from '../../utils'
import type { ArticleTextProps } from '../../types'
import styles from './article-text.module.css'

export function ArticleText({ text, photos }: ArticleTextProps) {
  return (
    <div className={styles.text}>
      <Markdown
        remarkPlugins={[startHeadingsAtTopLevel]}
        components={createMarkdownComponents(photos)}
      >
        {text}
      </Markdown>
    </div>
  )
}
