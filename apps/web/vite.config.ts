import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type ConfigEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const localApi = 'http://localhost:4000';

type DemoAccount = { email: string; password: string };
type DemoProfile = DemoAccount & { key: string; label: string };

// The opt-in file outside the repo holds either a single disposable account
// or a list of test profiles. Only the public labels and keys reach the UI.
function localDemoLogin({ command, mode, isPreview }: ConfigEnv): Plugin | false {
  if (command !== 'serve' || mode !== 'development' || isPreview) return false;
  const file = loadEnv(mode, __dirname, 'FRAMEBASE_').FRAMEBASE_DEMO_ACCOUNT_FILE;
  if (!file || !existsSync(file)) return false;

  const fixture: DemoAccount | { profiles: DemoProfile[] } = JSON.parse(readFileSync(file, 'utf8'));
  const profiles = 'profiles' in fixture ? fixture.profiles : [];
  const options = profiles.map(({ key, label }) => ({ value: key, label }));
  return {
    name: 'framebase-local-demo',
    config: () => ({
      define: {
        'import.meta.env.LOCAL_DEMO': true,
        'import.meta.env.LOCAL_DEMO_OPTIONS': JSON.stringify(options),
      },
    }),
    configureServer(server) {
      server.middlewares.use('/__local/demo-login', async (req, res) => {
        const { host, origin } = req.headers;
        const loopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];
        if (
          req.method !== 'POST' ||
          !loopback.includes(req.socket.remoteAddress ?? '') ||
          !host ||
          !/^(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(host) ||
          origin !== `http://${host}`
        ) {
          res.writeHead(403).end();
          return;
        }

        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('Content-Type', 'application/json');
        try {
          const key = req.headers['x-framebase-demo'];
          const account = 'profiles' in fixture
            ? profiles.find((profile) => profile.key === key)
            : fixture;
          if (!account) {
            res.writeHead(400).end(JSON.stringify({ message: 'Choose a demo account.' }));
            return;
          }
          const { email, password } = account;
          const response = await fetch(`${localApi}/api/v1/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
            redirect: 'error',
            signal: AbortSignal.timeout(10000),
          });
          res.statusCode = response.status;
          res.end(await response.text());
        } catch {
          res.writeHead(503).end(JSON.stringify({ message: 'The local demo is unavailable.' }));
        }
      });
    },
  };
}

export default defineConfig((env) => ({
  plugins: [react(), tailwindcss(), localDemoLogin(env)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@bklitui/ui/charts': path.resolve(__dirname, './src/components/ui/charts/index.ts'),
    },
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: localApi,
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.spec.ts', 'src/**/*.spec.tsx'],
  },
}));
