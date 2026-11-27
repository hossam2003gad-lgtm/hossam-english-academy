import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';
import chatHandler from './api/chat';

function createLocalChatApiMiddleware(): Connect.NextHandleFunction {
  return async (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
    const reqUrl = req.url ?? '';
    if (!reqUrl.startsWith('/api/chat')) {
      next();
      return;
    }

    let rawBody = '';
    req.on('data', (chunk) => {
      rawBody += String(chunk);
    });

    req.on('end', async () => {
      const vercelRes = {
        status(code: number) {
          res.statusCode = code;
          return vercelRes;
        },
        setHeader(name: string, value: string) {
          res.setHeader(name, value);
        },
        json(payload: unknown) {
          if (!res.getHeader('Content-Type')) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
          }
          res.end(JSON.stringify(payload));
        },
        end(chunk?: string) {
          res.end(chunk ?? '');
        },
      };

      try {
        await chatHandler(
          { method: req.method, body: rawBody },
          vercelRes,
        );
      } catch (err) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(
          JSON.stringify({
            ok: false,
            error: err instanceof Error ? err.message : 'Local API proxy error',
          }),
        );
      }
    });
  };
}

function localApiChatPlugin(): Plugin {
  return {
    name: 'local-api-chat-proxy',
    configureServer(server) {
      server.middlewares.use(createLocalChatApiMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createLocalChatApiMiddleware());
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiChatPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
});
