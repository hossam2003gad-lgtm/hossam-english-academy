import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';
import chatHandler from './api/chat.ts';
import ttsHandler from './api/tts.ts';
import { mintLiveTokenHandler } from './api/live-token.ts';
import { mintLiveKitTokenHandler } from './api/livekit-token.ts';

function createVercelResponseAdapter(res: ServerResponse) {
  const adapter = {
    status(code: number) {
      res.statusCode = code;
      return adapter;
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
    end(chunk?: string | Uint8Array) {
      res.end(chunk ?? '');
    },
  };
  return adapter;
}

function readRequestBody(req: IncomingMessage): Promise<string> {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return Promise.resolve('');
  }
  return new Promise((resolve) => {
    let rawBody = '';
    req.on('data', (chunk) => {
      rawBody += String(chunk);
    });
    req.on('end', () => resolve(rawBody));
  });
}

function createLocalApiMiddleware(): Connect.NextHandleFunction {
  return async (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
    const reqUrl = req.url ?? '';
    const isChat = reqUrl.startsWith('/api/chat');
    const isTts = reqUrl.startsWith('/api/tts');
    const isLiveToken = reqUrl.startsWith('/api/live-token');
    const isLiveKitToken = reqUrl.startsWith('/api/livekit-token');

    if (!isChat && !isTts && !isLiveToken && !isLiveKitToken) {
      next();
      return;
    }

    const vercelRes = createVercelResponseAdapter(res);

    try {
      const rawBody = await readRequestBody(req);
      if (isTts) {
        await ttsHandler(
          { method: req.method, url: reqUrl, body: rawBody },
          vercelRes,
        );
      } else if (isLiveKitToken) {
        await mintLiveKitTokenHandler(
          {
            method: req.method,
            body: rawBody,
            headers: req.headers,
            socket: req.socket,
          },
          vercelRes,
        );
      } else if (isLiveToken) {
        await mintLiveTokenHandler(
          {
            method: req.method,
            body: rawBody,
            headers: req.headers,
            socket: req.socket,
          },
          vercelRes,
        );
      } else {
        await chatHandler(
          { method: req.method, body: rawBody },
          vercelRes,
        );
      }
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
  };
}

function localApiPlugin(): Plugin {
  return {
    name: 'local-api-proxy',
    configureServer(server) {
      server.middlewares.use(createLocalApiMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createLocalApiMiddleware());
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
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
