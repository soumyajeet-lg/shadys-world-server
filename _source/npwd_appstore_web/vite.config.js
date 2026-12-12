import { defineConfig } from 'vite';
import federation from '@originjs/vite-plugin-federation';

// Builds the App Store as an NPWD external app.
// NPWD loads https://cfx-nui-npwd_appstore/web/dist/remoteEntry.js and calls the exposed "./config".
export default defineConfig({
  base: './',
  esbuild: {
    // classic runtime: every JSX element uses the React instance shared by NPWD (React 17)
    jsx: 'transform',
    jsxFactory: 'React.createElement',
    jsxFragment: 'React.Fragment',
  },
  plugins: [
    federation({
      name: 'npwd_appstore',
      filename: 'remoteEntry.js',
      exposes: { './config': './src/config.jsx' },
      shared: ['react', 'react-dom'],
    }),
  ],
  build: {
    outDir: '../../resources/[npwd-apps]/npwd_appstore/web/dist',
    emptyOutDir: true,
    target: 'esnext',
    modulePreload: false,
    minify: true,
    cssCodeSplit: false,
    assetsDir: '',
  },
});
