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
    include: ['monaco-editor'],
    exclude: ['core-js']
  },
  define: {
    global: 'globalThis'
  }
})
