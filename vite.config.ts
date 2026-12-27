import path from 'path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// `vite dev` does not run Vercel functions, so serve api/chat.ts with the same handler.
const devChatApi = (env: Record<string, string>): Plugin => ({
  name: 'dev-chat-api',
  apply: 'serve',
  configureServer(server) {
    // Server-side only: these go into Node's environment, never the client bundle.
    for (const key of ['GEMINI_API_KEY', 'VITE_GEMINI_API_KEY']) {
      if (env[key]) process.env[key] ||= env[key];
    }
    server.middlewares.use('/api/chat', async (req, res) => {
      try {
        const mod = await server.ssrLoadModule('/api/chat.ts');
        await mod.default(req, res);
      } catch (error) {
        console.error('[chat] dev handler failed:', error);
        if (!res.headersSent) res.statusCode = 500;
        res.end();
      }
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react(), devChatApi(env)],
    define: {
      'process.env.EMAILJS_SERVICE_ID': JSON.stringify(env.VITE_EMAILJS_SERVICE_ID || ''),
      'process.env.EMAILJS_TEMPLATE_ID': JSON.stringify(env.VITE_EMAILJS_TEMPLATE_ID || ''),
      'process.env.EMAILJS_PUBLIC_KEY': JSON.stringify(env.VITE_EMAILJS_PUBLIC_KEY || '')
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
