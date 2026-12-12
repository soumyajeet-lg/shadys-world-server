import { defineConfig } from 'vite';
// Browser-only preview build (not used by the game). Output goes to the scratch folder passed via PREVIEW_OUT.
export default defineConfig({
  esbuild: { jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment' },
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: process.env.PREVIEW_OUT, emptyOutDir: true,
    lib: { entry: 'src/preview.jsx', name: 'preview', formats: ['iife'], fileName: () => 'preview.js' },
  },
});
