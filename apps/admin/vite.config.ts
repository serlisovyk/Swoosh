import { defineConfig } from 'vite'
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'

const PORT_OPTIONS = { port: 5200, strictPort: true }

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  server: PORT_OPTIONS,
  preview: PORT_OPTIONS,
})
