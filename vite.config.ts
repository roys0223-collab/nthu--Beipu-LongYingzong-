import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/nthu--Beipu-LongYingzong-/',
  plugins: [
    react(),
    tailwindcss(),
    // Copies src/assets into dist/ so root-relative URLs like
    // "/src/assets/images/..." (e.g. generate_image output) still resolve
    // in production builds. Do not remove.
    {
      name: 'copy-unbundled-src-assets',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) {
          return;
        }
        const distDir = path.resolve(__dirname, 'dist');
        const srcAssets = path.resolve(__dirname, 'src/assets');
        if (!fs.existsSync(srcAssets)) {
          return;
        }
        const target = path.join(distDir, 'src/assets');
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.cpSync(srcAssets, target, { recursive: true });
      },
    },
  ],
});
