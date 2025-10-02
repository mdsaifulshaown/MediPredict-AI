import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current directory
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    // Config options
    server: {
      port: 3000,
      open: true // Automatically open browser
    },
    build: {
      outDir: 'dist',
      sourcemap: false, // Disable source maps in production
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: mode === 'production' // Remove console logs in production
        }
      }
    },
    // Define global constants
    define: {
      __APP_VERSION__: JSON.stringify(env.VITE_APP_VERSION || '2.0.0'),
      __BUILD_DATE__: JSON.stringify(new Date().toISOString())
    },
    // Security headers (for production deployment)
    // This would be handled by your hosting platform or server
  };
});