import './env.js';

const fallbackJwtSecret = 'dev-secret-change-in-production';
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET === fallbackJwtSecret)) {
  throw new Error('JWT_SECRET must be set to a non-default value in production');
}

export const jwtConfig = {
  secret: process.env.JWT_SECRET || fallbackJwtSecret,
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
};

export const corsConfig = {
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

export const rateLimitConfig = {
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
};

export const authRateLimitConfig = {
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
};

export const invitationRateLimitConfig = { ...authRateLimitConfig, max: 20 };
