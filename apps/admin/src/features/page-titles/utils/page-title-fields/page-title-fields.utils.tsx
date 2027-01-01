import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { SITE_PAGE_TEXTS } from '@swoosh/shared'
import { DefaultButton } from '../../components/default-button'
import { FieldLines } from '../../components/field-lines'
import { SearchPreview } from '../../components/search-preview'
import { checkPageDescription, checkPageTitle } from '../../validation'
import {
  DESCRIPTION_LINES_ID,
  DESCRIPTION_MESSAGES,
  SITE_PAGE_DETAILS,
  TITLE_LINES_ID,
  TITLE_MESSAGES,
} from '../../constants'
import type { PageTexts, PageTitleFieldsParts } from '../../types'
import { toDescriptionLengthLine, toTitleLengthLine } from '../length-lines'

export function createPageTitleFields({
  page,
  isGuest,
  classNames,
}: PageTitleFieldsParts): FormItem<PageTexts>[] {
  const codeTexts = SITE_PAGE_TEXTS[page]
  const { note } = SITE_PAGE_DETAILS[page]

  return [
    {
      type: FIELD_TYPE.GROUP,
      key: 'texts',
      className: classNames.texts,
      fields: [
        {
          type: FIELD_TYPE.GROUP,
          key: 'title-field',
          className: classNames.field,
          fields: [
            {
              type: FIELD_TYPE.TEXT,
              name: 'title',
              label: 'Title',
              autoComplete: 'off',
              'aria-describedby': TITLE_LINES_ID,
              check: checkPageTitle,
              messages: TITLE_MESSAGES,
            },
            {
              type: FIELD_TYPE.CONTENT,
              key: 'title-lines',
              content: ({ title }) => (
                <FieldLines
                  id={TITLE_LINES_ID}
                  codeText={codeTexts.title}
                  lengthLine={toTitleLengthLine(page, title)}
                />
              ),
            },
          ],
        },
        {
          type: FIELD_TYPE.GROUP,
          key: 'description-field',
          className: classNames.field,
          fields: [
            {
              type: FIELD_TYPE.TEXTAREA,
              name: 'description',
              label: 'Description',
              'aria-describedby': DESCRIPTION_LINES_ID,
              check: checkPageDescription,
              messages: DESCRIPTION_MESSAGES,
            },
            {
              type: FIELD_TYPE.CONTENT,
              key: 'description-lines',
              content: ({ description }) => (
                <FieldLines
                  id={DESCRIPTION_LINES_ID}
                  codeText={codeTexts.description}
                  lengthLine={toDescriptionLengthLine(page, description)}
                />
              ),
            },
          ],
        },
        {
          type: FIELD_TYPE.CONTENT,
          key: 'note',
          content: note && <p>{note}</p>,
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
          key: 'search-preview',
          content: (texts) => <SearchPreview page={page} {...texts} />,
        },
      ],
    },
    {
      type: FIELD_TYPE.GROUP,
      key: 'actions',
      className: classNames.actions,
      fields: [
        { type: FIELD_TYPE.SUBMIT, key: 'submit' },
        {
          type: FIELD_TYPE.CONTENT,
          key: 'default',
          content: ({ title, description }) => (
            <DefaultButton isDisabled={isGuest || (!title && !description)} />
          ),
        },
      ],
    },
  ]
}
