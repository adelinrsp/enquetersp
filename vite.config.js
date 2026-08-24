import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true },
  build: {
    outDir: 'dist',
    rollupOptions: {
      output: {
        // Firebase est lourd : on le sort du bundle applicatif pour que le
        // code métier puisse être re-déployé sans invalider ce chunk.
        manualChunks: {
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
