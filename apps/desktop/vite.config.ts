import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import electron from 'vite-plugin-electron'
import renderer from 'vite-plugin-electron-renderer'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        entry: 'electron/main.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: ['electron', 'electron-log'],
            },
          },
        },
      },
      {
        entry: 'electron/preload.ts',
        onstart(options) {
          options.reload()
        },
        vite: {
          build: {
            outDir: 'dist-electron',
            rollupOptions: {
              external: ['electron'],
            },
          },
        },
      },
    ]),
    renderer(),
  ],
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@coaching/shared': path.resolve(__dirname, '../../packages/api/src'),
      '@coaching/shared': path.resolve(__dirname, '../../packages/types/src'),
      '@coaching/shared': path.resolve(__dirname, '../../packages/hooks/src'),
      '@coaching/shared': path.resolve(__dirname, '../../packages/utils/src'),
      '@coaching/shared': path.resolve(__dirname, '../../packages/stores/src'),
      '@coaching/web': path.resolve(__dirname, '../web/src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 3000,
  },
})
