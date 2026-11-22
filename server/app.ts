import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { ordersRouter } from './routes/orders.ts';
import { productsRouter } from './routes/products.ts';
import { categoriesRouter } from './routes/categories.ts';
import { adminRouter } from './routes/admin.ts';
import { authRouter } from './routes/auth.ts';
import { seedRouter } from './routes/seed.ts';
import { cardsRouter } from './routes/cards.ts';
<<<<<<< HEAD
import { uploadRouter, serveImageFile } from './routes/upload.ts';
=======
import { uploadRouter } from './routes/upload.ts';
>>>>>>> 4f31ded31068a308341f3bc100875c598f4a48ed
import { settingsRouter } from './routes/settings.ts';
import { isDbConnected } from './config/db.ts';

export const app = express();

<<<<<<< HEAD
// Static directory for uploaded product and brand images with MongoDB fallback
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
app.use('/uploads', express.static(UPLOADS_DIR));
app.get('/uploads/:filename', serveImageFile);
=======
// Static directory for uploaded product and brand images
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
app.use('/uploads', express.static(UPLOADS_DIR));
>>>>>>> 4f31ded31068a308341f3bc100875c598f4a48ed

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow server-to-server, health checks or tools without origin (e.g. curl, render healthcheck)
    if (!origin) return callback(null, true);
    // Allow all Vercel deployments (*.vercel.app), Render (*.onrender.com), and local dev
    if (
      origin.endsWith('.vercel.app') ||
      origin.endsWith('.onrender.com') ||
      origin.includes('localhost') ||
      origin.includes('127.0.0.1')
    ) {
      return callback(null, true);
    }
    // Allow custom frontend domain or fallback
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
}));
<<<<<<< HEAD
app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ extended: true, limit: '30mb' }));
=======
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
>>>>>>> 4f31ded31068a308341f3bc100875c598f4a48ed

// Health Check & Database Status for Render / Uptime Monitoring
const healthCheckHandler = (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'My Computer E-Commerce Backend API',
    databaseConnected: isDbConnected(),
    timestamp: new Date().toISOString(),
  });
};
app.get('/health', healthCheckHandler);
app.get('/api/health', healthCheckHandler);

// Mount Routes
app.use('/api/orders', ordersRouter);
app.use('/api/products', productsRouter);
<<<<<<< HEAD
app.use('/api/admin/products', productsRouter); // Direct mount for admin product management
=======
>>>>>>> 4f31ded31068a308341f3bc100875c598f4a48ed
app.use('/api/categories', categoriesRouter);
app.use('/api/admin', adminRouter);
app.use('/api/auth', authRouter);
app.use('/api/cards', cardsRouter);
app.use('/api/upload', uploadRouter);
app.use('/api', uploadRouter); // for /api/media
app.use('/api/settings', settingsRouter);
app.use('/api', seedRouter);

<<<<<<< HEAD
// Catch-all 404 for all /api requests - GUARANTEED VALID JSON (prevents HTML/empty body crashes)
app.use('/api', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `API route not found: ${req.method} ${req.originalUrl || req.url}`,
  });
});

// Global Error Handler - ALWAYS RETURN JSON
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API Error]:', err);
  const status = err.status || err.statusCode || (err.name === 'MulterError' ? 400 : 500);
  if (!res.headersSent) {
    res.status(status).json({
      success: false,
      error: err.message || 'Internal Server Error',
      code: err.code || undefined,
    });
  }
});

=======
// Global Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[API Error]:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error',
  });
});

>>>>>>> 4f31ded31068a308341f3bc100875c598f4a48ed
export default app;
