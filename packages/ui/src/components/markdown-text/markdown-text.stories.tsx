import preview from '@ui/storybook/preview'
import { MarkdownText } from './markdown-text'

const PICTURE_SOURCE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><rect width="600" height="300" fill="#d9d9d9"/></svg>',
)}`

const meta = preview.meta({
  title: 'MarkdownText',
  component: MarkdownText,
  args: {
    text: [
      '# Caring for leather',
      'A paragraph with *emphasis*, **strong words**, `code` and a [link](#care).',
      '## Before you start',
      '- Take the laces out\n- Brush off the dirt',
      '1. Wipe\n2. Dry',
      '> Never dry a pair on a heater.',
      '```\n1 part of soap\n4 parts of water\n```',
      '---',
      '![The side of a pair](picture)',
      '![A picture that is lost, with no frame left](lost)',
      'A line  \nbroken in two, and <b>HTML</b> stays text.',
    ].join('\n\n'),
    renderLink: ({ href, children }) => <a href={href}>{children}</a>,
    renderPicture: (address) =>
      address === 'picture' && (
        <img src={PICTURE_SOURCE} alt="The side of a pair" width="100%" />
      ),
  },
})

export const EveryElement = meta.story()
