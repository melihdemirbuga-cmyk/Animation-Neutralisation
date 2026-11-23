import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: {
    target: 'es2022', assetsInlineLimit: 1000000,
    rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: 'assets/animation.js', assetFileNames: 'assets/[name][extname]' } },
    chunkSizeWarningLimit: 900
  }
});
