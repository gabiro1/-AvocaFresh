import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

import { corsConfig, rateLimitConfig, authRateLimitConfig, invitationRateLimitConfig } from './config/index.js';
import { requestId } from './middleware/requestId.js';
import { errorHandler } from './errors/handler.js';
import logger from './config/logger.js';

import authRoutes from './routes/auth.js';
import productRequestRoutes from './routes/productRequests.js';
import customerRoutes from './routes/customers.js';
import batchRoutes from './routes/batches.js';
import farmerRoutes from './routes/farmers.js';
import wasteCollectionRoutes from './routes/wasteCollections.js';
import impactRoutes from './routes/impact.js';
import dashboardRoutes from './routes/dashboard.js';
import accountRoutes from './routes/account.js';
import selfRoutes from './routes/self.js';
import partnershipRoutes from './routes/partnerships.js';
import userRoutes from './routes/users.js';
import roleRoutes from './routes/roles.js';
import searchRoutes from './routes/search.js';
import settingsRoutes from './routes/settings.js';

const app = express();

app.use(helmet());
app.use(cors(corsConfig));
app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(requestId);

app.use(rateLimit(rateLimitConfig));
app.use('/api/v1/auth/login', rateLimit(authRateLimitConfig));
app.use('/api/v1/auth/register', rateLimit(authRateLimitConfig));
app.use('/api/v1/auth/invitations', rateLimit(invitationRateLimitConfig));

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      requestId: req.id,
      method: req.method,
      route: req.originalUrl,
      status: res.statusCode,
      duration,
    });
  });
  next();
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/health/ready', async (req, res) => {
  try {
    const prisma = (await import('./config/prisma.js')).default;
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/product-requests', productRequestRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1/batches', batchRoutes);
app.use('/api/v1/farmers', farmerRoutes);
app.use('/api/v1/waste-collections', wasteCollectionRoutes);
app.use('/api/v1/impact', impactRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/account', accountRoutes);
app.use('/api/v1/self', selfRoutes);
app.use('/api/v1/partnerships', partnershipRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/roles', roleRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/settings', settingsRoutes);

app.use(errorHandler);

export default app;
