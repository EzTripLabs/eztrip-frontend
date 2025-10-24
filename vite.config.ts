import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react-swc'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // resolve: {
  //   preserveSymlinks: true,
  //   alias: {
  //     '@': path.resolve(__dirname, './src'),
  //   },
  // }
})
