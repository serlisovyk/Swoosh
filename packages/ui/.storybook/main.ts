import { resolve } from 'node:path'
import babel from '@rolldown/plugin-babel'
import { defineMain } from '@storybook/react-vite/node'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'

const UI_STYLES = resolve(import.meta.dirname, '../src/styles')

export default defineMain({
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx', '../../forms/src/**/*.stories.tsx'],
  addons: ['@storybook/addon-a11y'],
  viteFinal: (config) => ({
    ...config,
    resolve: {
      ...config.resolve,
      tsconfigPaths: true,
      alias: { '@ui/styles': UI_STYLES },
    },
    plugins: [
      ...(config.plugins ?? []),
      react(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
  }),
})
