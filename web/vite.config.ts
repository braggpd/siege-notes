/// <reference types="vitest/config" />
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// This file lives in web/, so the repo root is one directory up.
// Content JSON and markdown live there and are imported by the app.
const rootDir = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  // Served from the root of its own CloudFront distribution, so asset
  // URLs start with /. See docs/DEPLOY.md.
  base: '/',
  server: {
    fs: {
      allow: [path.resolve(rootDir, '..')],
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
})
