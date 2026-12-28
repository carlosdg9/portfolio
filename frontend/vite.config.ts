import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const LOCAL_RADAR_MOCK_PATH = path.resolve(
  import.meta.dirname,
  '../../sovereign-scrapper/out/latest.json',
)

function localRadarMockPlugin(): Plugin {
  return {
    name: 'local-radar-mock',
    configureServer(server) {
      server.middlewares.use('/__radar-mock/latest.json', (_req, res) => {
        if (!fs.existsSync(LOCAL_RADAR_MOCK_PATH)) {
          res.statusCode = 404
          res.end('Local radar mock not found')
          return
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        res.end(fs.readFileSync(LOCAL_RADAR_MOCK_PATH, 'utf-8'))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localRadarMockPlugin()],
})
