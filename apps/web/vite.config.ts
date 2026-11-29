import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

const appOriginPlaceholder = '__APP_ORIGIN__'

function resolveAppOrigin(mode: string): string {
  const env = loadEnv(mode, rootDir, '')
  return (env.VITE_APP_ORIGIN ?? 'http://localhost:5173').replace(/\/$/, '')
}

function appOriginMetaPlugin(mode: string) {
  const origin = resolveAppOrigin(mode)
  return {
    name: 'dns-lab-html-meta',
    transformIndexHtml: {
      order: 'post' as const,
      handler(html: string) {
        return html.replaceAll(appOriginPlaceholder, origin)
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    appOriginMetaPlugin(mode),
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://127.0.0.1:4000',
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}))
