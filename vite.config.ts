import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'fs'
import type { Plugin as EsbuildPlugin } from 'esbuild'

// hsn-code-package ships CJS that loads its data via
//   require(path.join(__dirname, 'data', '*.json'))
// Neither esbuild nor Rollup can statically resolve a dynamic __dirname path,
// so the JSON never gets bundled and `path` gets externalized (breaking the
// browser build). We rewrite those calls to static relative requires.
const rewrite = (code: string) =>
  code.replace(
    /require\(path\.join\(__dirname,\s*['"]data['"]\s*,\s*['"]([^'"]+)['"]\)\)/g,
    (_m, file) => `require('./data/${file}')`,
  )

// Dev: rewrite during esbuild dependency pre-bundling.
const hsnEsbuildFix: EsbuildPlugin = {
  name: 'hsn-dirname-fix-esbuild',
  setup(build) {
    build.onLoad({ filter: /hsn-code-package[/\\](index|sac)\.js$/ }, (args) => ({
      contents: rewrite(readFileSync(args.path, 'utf8')),
      loader: 'js',
    }))
  },
}

// Build: rewrite during the Rollup pass, before @rollup/plugin-commonjs runs.
const hsnRollupFix: Plugin = {
  name: 'hsn-dirname-fix-rollup',
  enforce: 'pre',
  transform(code, id) {
    if (/hsn-code-package[/\\](index|sac)\.js$/.test(id)) return rewrite(code)
  },
}

export default defineConfig({
  plugins: [react(), hsnRollupFix],
  optimizeDeps: {
    include: ['hsn-code-package'],
    esbuildOptions: {
      plugins: [hsnEsbuildFix],
    },
  },
})
