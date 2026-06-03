import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'fs'
import type { Plugin as EsbuildPlugin } from 'esbuild'

// hsn-code-package ships CJS that uses require(path.join(__dirname, 'data', '*.json')).
// esbuild can't statically resolve dynamic __dirname paths, so we rewrite them
// to static relative requires via an esbuild plugin that runs during dep pre-bundling.
const hsnEsbuildFix: EsbuildPlugin = {
  name: 'hsn-dirname-fix',
  setup(build) {
    build.onLoad({ filter: /hsn-code-package[/\\](index|sac)\.js$/ }, (args) => {
      let code = readFileSync(args.path, 'utf8')
      code = code.replace(
        /require\(path\.join\(__dirname,\s*['"]data['"]\s*,\s*['"]([^'"]+)['"]\)\)/g,
        (_match, file) => `require('./data/${file}')`,
      )
      return { contents: code, loader: 'js' }
    })
  },
}

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['hsn-code-package'],
    esbuildOptions: {
      plugins: [hsnEsbuildFix],
    },
  },
})
