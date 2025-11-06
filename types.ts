import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from 'path'; // path import करें

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => { 
  const env = loadEnv(mode, process.cwd(), '');

  return {
    // *** FIX 1: GitHub Pages के लिए बेस पाथ जोड़ना ***
    base: "/Ai/", 

    plugins: [react()],
    
    server: {
      host: '0.0.0.0',
      port: 3000,
    },
    define: {
      // यह सुनिश्चित करता है कि आपकी API Key सही से लोड हो
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        // यह सुनिश्चित करता है कि इंटरनल पाथ सही से हल हों
        '~': path.resolve(__dirname, './src'),
      },
    },
  };
});
