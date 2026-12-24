import addonA11y from '@storybook/addon-a11y'
import { definePreview } from '@storybook/react-vite'
import '../src/styles/fonts.css'
import '../src/styles/tokens.css'

export default definePreview({
  addons: [addonA11y()],
})
