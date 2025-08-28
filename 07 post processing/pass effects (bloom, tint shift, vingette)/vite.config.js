import glsl from 'vite-plugin-glsl';

export default {
  root: 'src/',
  publicDir: '../public/',
  base: './',
  server: {
    host: true,
    open: !('SANDBOX_URL' in process.env || 'CODESANDBOX_HOST' in process.env),
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true, // Empty the folder first
    sourcemap: true, // Add sourcemap
    target: 'esnext', // Use modern JavaScript features
  },
  plugins: [glsl()],
};
