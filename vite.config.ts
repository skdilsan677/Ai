import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import * as path from 'path';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => { 
  const env = loadEnv(mode, process.cwd(), '');

  return {
    // *** FIX: यह वह सही जगह है जहाँ 'base' प्रॉपर्टी होनी चाहिए ***
    base: "/Ai/", 

    plugins: [react()],
    
    server: {
      host: '0.0.0.0',
      port: 3000,
    },
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '~': path.resolve(__dirname, './src'),
      },
    },
  };
});
