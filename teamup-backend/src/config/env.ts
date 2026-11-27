import dotenv from 'dotenv';

dotenv.config();

const rawOrigins = process.env.FRONTEND_URL || 'http://localhost:5173';

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'teamup-dev-secret-change-in-production',
  jwtExpiresIn: '7d' as const,
  frontendOrigins: rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};

if (!env.databaseUrl) {
  throw new Error('DATABASE_URL environment variable is required');
}

if (env.nodeEnv === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required in production');
}
