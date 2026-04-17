import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";

// https://vite.dev/config/
export default defineConfig({
  base: './',
  build: {
    sourcemap: false, // 移除sourcemap以减小文件大小
    minify: 'terser', // 使用terser进行更彻底的压缩
    terserOptions: {
      compress: {
        drop_console: true, // 移除console.log等
        drop_debugger: true, // 移除debugger
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          // 将第三方库拆分为单独的chunk
          vendor: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          ui: ['lucide-react'],
          state: ['zustand'],
          forms: ['react-hook-form', '@hookform/resolvers', 'zod'],
        },
      },
    },
  },
  plugins: [
    react({
      babel: {
        plugins: [
          // 仅在开发环境使用react-dev-locator
          process.env.NODE_ENV === 'development' ? 'react-dev-locator' : undefined,
        ].filter(Boolean),
      },
    }),
    tsconfigPaths()
  ],
})
