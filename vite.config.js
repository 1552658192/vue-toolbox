import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3000,
    open: true,
    hmr: true
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      external: (id) => {
        // 忽略所有globalThis相关的polyfill
        if (id.includes('globalThis') || id.includes('define-globalThis-property')) {
          return true
        }
        return false
      }
    }
  },
  optimizeDeps: {
    include: ['monaco-editor', 'iconv-lite', 'buffer', 'string_decoder', 'stream-browserify'],
    exclude: ['core-js'],
    esbuildOptions: {
      define: {
        global: 'globalThis'
      }
    }
  },
  define: {
    global: 'globalThis',
    'process.env': {},
    'process.version': '"v18.0.0"'
  },
  resolve: {
    alias: {
      buffer: 'buffer',
      stream: 'stream-browserify',
      string_decoder: 'string_decoder'
    }
  }
})
