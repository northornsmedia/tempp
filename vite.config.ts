import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Ignore downloaded media dropped into repo root so Windows file locks don't crash Vite
      ignored: (filePath: string) => {
        const normalized = filePath.replace(/\\/g, '/')
        const root = process.cwd().replace(/\\/g, '/')
        const rel = path.posix.relative(root, normalized)
        return Boolean(rel && !rel.includes('/') && /\.(gif|mp4|mov|zip)$/i.test(rel))
      },
    },
  },
})
