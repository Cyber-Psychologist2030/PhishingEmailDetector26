import { defineConfig } from 'vite';

// PhishGuard is plain HTML/CSS/JS served statically from the public folder.
// No bundler entry needed, so we point Vite at a tiny root file.
export default defineConfig({
  root: 'public',
  publicDir: false,
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
});