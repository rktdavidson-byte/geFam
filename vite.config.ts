import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
// Fix: Import `fileURLToPath` and `URL` to resolve path in ES module.
import { fileURLToPath, URL } from 'url';

// Configuration de Vite simplifiée pour éviter les problèmes de build potentiels avec Capacitor.
// La compression, la division manuelle des chunks et le visualiseur ont été retirés.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true
      },
      manifest: {
        name: "RinVo - Gestion Budget",
        short_name: "RinVo",
        description: "RinVo est votre tableau de bord financier personnel, alliant un design élégant à des outils puissants.",
        start_url: ".",
        display: "standalone",
        background_color: "#0F172A",
        theme_color: "#0F172A",
        icons: [
          {
            src: "icon-192.svg",
            sizes: "192x192",
            type: "image/svg+xml"
          },
          {
            src: "icon-512.svg",
            sizes: "512x512",
            type: "image/svg+xml"
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      // Fix: __dirname is not available in ES modules. This uses import.meta.url to get the current directory.
      '@': fileURLToPath(new URL('.', import.meta.url)),
    },
  },
  build: {
    // Augmentation de la limite de taille pour les avertissements de chunk.
    chunkSizeWarningLimit: 1500,
  },
});