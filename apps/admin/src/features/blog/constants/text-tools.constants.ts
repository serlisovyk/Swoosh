import { toBoldEdit, toHeadingEdit, toLinkEdit, toListEdit } from '../utils'

export const TEXT_TOOLS = [
  { label: 'Heading', createEdit: toHeadingEdit },
  { label: 'Bold', createEdit: toBoldEdit },
  { label: 'Link', createEdit: toLinkEdit },
  { label: 'List', createEdit: toListEdit },
]
