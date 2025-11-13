/// <reference types="vitest/config" />

import path from 'path'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    globals: true,             // Permite usar describe, it, expect sem importar
    environment: "jsdom",      // Simula o navegador
    setupFiles: "./src/setup-tests.ts", // Arquivo de setup
    css: true,                 // Permite importar CSS/Tailwind nos testes
    coverage: {
      provider: "v8",          // Gera relatório de cobertura
      reporter: ["text", "html"],
    },
    alias: {
      "@": "/src",             // Garante que o alias funciona nos testes
    },
  },
})
