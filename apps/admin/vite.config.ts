import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'

const PORT_OPTIONS = { port: 5200, strictPort: true }

const UI_STYLES = resolve(import.meta.dirname, '../../packages/ui/src/styles')

export default defineConfig({
  resolve: { tsconfigPaths: true, alias: { '@ui/styles': UI_STYLES } },
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: PORT_OPTIONS,
  preview: PORT_OPTIONS,
})
