import { FIELD_TYPE } from '../../constants'
import type { FormItem } from '../../types'
import type { PaletteValues } from '../types'

const COLORS_MAX = 3

export const PALETTE_FIELDS: FormItem<PaletteValues>[] = [
  { type: FIELD_TYPE.TEXT, name: 'title', label: 'Title' },
  {
    type: FIELD_TYPE.LIST,
    name: 'colors',
    addLabel: 'Add color',
    maxItems: COLORS_MAX,
    createItem: (colors) => ({ name: '', hex: colors.at(-1)?.hex ?? '' }),
    createFields: ({ index }) => [
      {
        type: FIELD_TYPE.TEXT,
        name: `colors.${index}.name`,
        label: 'Color',
        'aria-label': `Color ${index + 1}`,
        check: (name, { colors }) => {
          const isRepeated = colors
            .slice(0, index)
            .some((color) => color.name.toLowerCase() === name.toLowerCase())

          if (isRepeated) return 'TAKEN'
        },
        messages: { TAKEN: 'This name is taken.' },
      },
      {
        type: FIELD_TYPE.COLOR,
        name: `colors.${index}.hex`,
        label: 'Shade',
        'aria-label': `Shade of color ${index + 1}`,
      },
    ],
    getRemoveLabel: ({ item, index }) =>
      `Remove ${item.name || `color ${index + 1}`}`,
    getRemovalReason: ({ items }) => {
      if (items.length === 1) return 'The last color stays.'
    },
  },
]
