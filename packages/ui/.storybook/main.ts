import babel from '@rolldown/plugin-babel'
import { defineMain } from '@storybook/react-vite/node'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'

export default defineMain({
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-a11y'],
  viteFinal: (config) => ({
    ...config,
    resolve: { ...config.resolve, tsconfigPaths: true },
    plugins: [
      ...(config.plugins ?? []),
      react(),
      babel({ presets: [reactCompilerPreset()] }),
    ],
  }),
})
