import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(({ mode }) => {
  // Load env from custom 'env' folder
  const envDir = path.resolve(__dirname, 'env');
  const env = loadEnv(mode, envDir, 'VITE_'); // Only load VITE_* vars

  return {
    plugins: [react()],
    envDir,
    // ✅ SAFE: Remove dangerous 'process.env' define
    // Vite automatically exposes VITE_* vars via import.meta.env
    
    server: {
      proxy: {
        '/api': {
          target: (env.VITE_API_BASE_URL || 'https://complaint.hub.swajyot.co.in:9091').trim(),
          changeOrigin: true,
          secure: false,
        }
      }
    },
    
    // ✅ FIX LARGE CHUNKS (from your build warning)
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            pdf: ['jspdf', 'html2canvas'],
            icons: ['lucide-react']
          }
        }
      },
      chunkSizeWarningLimit: 1000
    }
  };
});


// npm uninstall @emotion/react @emotion/styled @hookform/resolvers date-fns emoji-picker-react html2canvas install jspdf jspdf-autotable moment npm pdfjs-dist react-big-calendar react-chartjs-2 react-google-recaptcha react-hot-toast react-to-print yup zustand
