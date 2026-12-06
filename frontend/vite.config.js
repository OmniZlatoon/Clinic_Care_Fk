import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function localBootstrapCredentialsPlugin(credentials) {
  return {
    name: 'local-bootstrap-admin-credentials',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__local-demo-admin', (request, response) => {
        response.setHeader('Cache-Control', 'no-store, private');
        response.setHeader('X-Content-Type-Options', 'nosniff');
        if (request.method !== 'GET') {
          response.statusCode = 405;
          response.end();
          return;
        }
        if (credentials.enabled !== 'true' || !credentials.username || !credentials.password) {
          response.statusCode = 404;
          response.end();
          return;
        }
        response.setHeader('Content-Type', 'application/json; charset=utf-8');
        response.end(JSON.stringify({
          username: credentials.username,
          password: credentials.password,
        }));
      });
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const frontendEnv = loadEnv(mode, '.', '');
  const frontendRoot = fileURLToPath(new URL('.', import.meta.url));
  const platformEnv = command === 'serve' && mode === 'development'
    ? loadEnv(mode, resolve(frontendRoot, '../enterprise-platform'), '')
    : {};
  const development = command === 'serve' && mode === 'development';

  return {
  plugins: [
    react(),
    tailwindcss(),
    ...(development ? [localBootstrapCredentialsPlugin({
      enabled: platformEnv.SHOW_DEMO_ADMIN_CREDENTIALS,
      username: platformEnv.BOOTSTRAP_ADMIN_USERNAME,
      password: platformEnv.BOOTSTRAP_ADMIN_PASSWORD,
    })] : []),
  ],
  server: {
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: frontendEnv.VITE_API_PROXY_TARGET
          || `http://127.0.0.1:${platformEnv.GATEWAY_PORT || '8000'}`,
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/test/**'],
      thresholds: {
        lines: 80,
      },
    },
  },
  };
});
