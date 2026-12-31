import { FIELD_TYPE } from '@swoosh/forms'
import { ARTICLE_TEXT_MAX_LENGTH, toSlug } from '@swoosh/shared'
import { ADDRESS_MESSAGES, ADDRESS_WARNING } from '@/shared/constants'
import { checkAddress } from '@/shared/validation'
import { PreviewSheet } from '../../components/preview-sheet'
import { checkSummary, checkText, checkTitle } from '../../validation'
import {
  ADDRESS_FOLLOWS_HINT,
  ARTICLE_MESSAGES,
  SUMMARY_HINT,
  TEXT_FIELD_NAME,
  TOPIC_CHOICES,
} from '../../constants'
import type { ArticleField, ArticleFieldsParts } from '../../types'

function createAddressFields({ article }: ArticleFieldsParts): ArticleField[] {
  const addressField = {
    type: FIELD_TYPE.TEXT,
    name: 'slug',
    label: 'Address',
    autoComplete: 'off',
    required: true,
    check: checkAddress,
    messages: ADDRESS_MESSAGES,
  } as const

  if (!article) {
    const follows = { name: 'title', toValue: toSlug } as const

    return [{ ...addressField, follows, hint: ADDRESS_FOLLOWS_HINT }]
  }

  if (!article.publishedAt) return [addressField]

  const warning: ArticleField = {
    type: FIELD_TYPE.CONTENT,
    key: 'address-warning',
    content: ({ slug }) =>
      slug !== article.slug && <p role="alert">{ADDRESS_WARNING}</p>,
  }

  return [addressField, warning]
}

function createTextFields(parts: ArticleFieldsParts): ArticleField[] {
  const { textFiles, sources, pane, tools, classNames } = parts

  return [
    { type: FIELD_TYPE.CONTENT, key: 'pane-switch', content: pane },
    {
      type: FIELD_TYPE.GROUP,
      key: 'panes',
      className: classNames.panes,
      fields: [
        {
          type: FIELD_TYPE.GROUP,
          key: 'write',
          className: classNames.write,
          fields: [
            { type: FIELD_TYPE.CONTENT, key: 'tools', content: tools },
            {
              type: FIELD_TYPE.TEXTAREA,
              name: TEXT_FIELD_NAME,
              label: 'Text',
              required: true,
              check: (text) => checkText(text, textFiles),
              messages: ARTICLE_MESSAGES.text,
            },
            {
              type: FIELD_TYPE.CONTENT,
              key: 'count',
              content: ({ text = '' }) => (
                <p className={classNames.count}>
                  {text.length.toLocaleString('en-US')} of{' '}
                  {ARTICLE_TEXT_MAX_LENGTH.toLocaleString('en-US')}
                </p>
              ),
            },
          ],
        },
        {
          type: FIELD_TYPE.GROUP,
          key: 'preview',
          className: classNames.preview,
          fields: [
            {
              type: FIELD_TYPE.CONTENT,
              key: 'preview-text',
              content: ({ text = '' }) => (
                <PreviewSheet text={text} sources={sources} />
              ),
            },
          ],
        },
      ],
    },
  ]
}

export function createArticleFields(parts: ArticleFieldsParts): ArticleField[] {
  const { cover, panel, classNames } = parts

  return [
    {
      type: FIELD_TYPE.GROUP,
      key: 'main',
      className: classNames.main,
      fields: [
        {
          type: FIELD_TYPE.TEXT,
          name: 'title',
          label: 'Title',
          autoComplete: 'off',
          required: true,
          check: checkTitle,
          messages: ARTICLE_MESSAGES.title,
        },
        ...createAddressFields(parts),
        {
          type: FIELD_TYPE.SELECT,
          name: 'topic',
          label: 'Topic',
          placeholder: 'Choose',
          options: TOPIC_CHOICES,
          required: true,
          messages: ARTICLE_MESSAGES.topic,
        },
        {
          type: FIELD_TYPE.TEXTAREA,
          name: 'summary',
          label: 'Summary',
          required: true,
          check: checkSummary,
          messages: ARTICLE_MESSAGES.summary,
        },
        {
          type: FIELD_TYPE.CONTENT,
          key: 'summary-hint',
          content: <p className={classNames.hint}>{SUMMARY_HINT}</p>,
        },
        { type: FIELD_TYPE.CONTENT, key: 'cover', content: cover },
        {
          type: FIELD_TYPE.GROUP,
          key: 'writing',
          'aria-label': 'Text of the article',
          className: classNames.writing,
          fields: createTextFields(parts),
        },
      ],
    },
    {
      type: FIELD_TYPE.GROUP,
      key: 'panel',
      'aria-label': 'State',
      className: classNames.actions,
      fields: [
        { type: FIELD_TYPE.CONTENT, key: 'state', content: panel.state },
        { type: FIELD_TYPE.SUBMIT, key: 'submit' },
        {
          type: FIELD_TYPE.CONTENT,
          key: 'after-submit',
          content: panel.afterSubmit,
        },
      ],
    },
  ]
}
