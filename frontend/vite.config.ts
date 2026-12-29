import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const LOCAL_RADAR_OUT_DIR = path.resolve(
  import.meta.dirname,
  '../../intel-radar-worker/out',
)
const ALLOWED_RADAR_MOCK_FILES =
  /^(latest\.json|health\.json|archive\/index\.json|archive\/\d{4}-\d{2}\.json)$/

function localRadarMockPlugin(): Plugin {
  return {
    name: 'local-radar-mock',
    configureServer(server) {
      server.middlewares.use('/__radar-mock', (req, res, next) => {
        const cleanPath = (req.url ?? '').split('?')[0].replace(/^\/+/, '')
        if (!ALLOWED_RADAR_MOCK_FILES.test(cleanPath)) {
          next()
          return
        }
        const targetFile = path.resolve(LOCAL_RADAR_OUT_DIR, cleanPath)
        if (!targetFile.startsWith(LOCAL_RADAR_OUT_DIR) || !fs.existsSync(targetFile)) {
          res.statusCode = 404
          res.end('Local radar mock not found')
          return
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        res.end(fs.readFileSync(targetFile, 'utf-8'))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localRadarMockPlugin()],
})
