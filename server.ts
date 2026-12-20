import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { createServer as createViteServer } from 'vite';
import { PORT } from './server/config.ts';
import { connectDatabase } from './server/db.ts';
import authRoutes from './server/routes/authRoutes.ts';
import orderRoutes from './server/routes/orderRoutes.ts';
import productRoutes from './server/routes/productRoutes.ts';

function isHtmlNavigationRequest(req: Request): boolean {
  if (req.method !== 'GET') return false;
  if (req.headers['x-requested-with'] === 'ShopEase') return false;
  const accept = req.headers.accept || '';
  return accept.includes('text/html');
}

function mountApiAlias(router: Router) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (isHtmlNavigationRequest(req)) {
      next();
      return;
    }
    router(req, res, next);
  };
}

async function startServer() {
  await connectDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Canonical JSON API endpoints used by the React storefront
  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);

  // Direct REST aliases matching the Task 1 / MERN specification (/products, /auth, /orders)
  // Browser HTML navigation requests fall through cleanly to React Router SPA fallback.
  app.use('/auth', mountApiAlias(authRoutes));
  app.use('/products', mountApiAlias(productRoutes));
  app.use('/orders', mountApiAlias(orderRoutes));

  // Unmatched API routes return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  // Centralized error handler (never leaks stack traces to clients)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({ error: 'Malformed JSON payload.' });
      return;
    }
    console.error('Unhandled server error:', err);
    res.status(500).json({ error: 'An unexpected server error occurred.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShopEase server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ShopEase server:', err);
  process.exit(1);
});
