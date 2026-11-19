import 'dotenv/config';

import express from 'express';
import { createServer } from 'http';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import prisma from './src/server/prisma.js';
import { setupWebSocketServer } from './src/server/socket.js';
import { createApiRoutes } from './src/server/routes.js';
import { errorHandler } from './src/server/middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function validateEnvironment(): void {
  const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
  const missingEnvVars = requiredEnvVars.filter((name) => !process.env[name]);

  if (missingEnvVars.length > 0) {
    console.error('================================================================');
    console.error('❌ FATAL ERROR: Missing Required Environment Variable(s):');
    missingEnvVars.forEach((v) => console.error(`   - ${v}`));
    console.error('Please configure them in your .env file before starting the server.');
    console.error('================================================================');
    process.exit(1);
  }
}

function maskDatabaseUrl(rawUrl: string): string {
  try {
    if (rawUrl.startsWith('file:')) {
      return rawUrl;
    }
    const parsed = new URL(rawUrl);
    if (parsed.password) {
      parsed.password = '******';
    }
    return parsed.toString();
  } catch {
    return rawUrl.replace(/:([^:@/]+)@/, ':******@');
  }
}

async function verifyDatabaseConnection(): Promise<void> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log('✓ Database connection verified successfully.');
  } catch (error) {
    console.error('❌ FATAL: Database connection check failed:');
    console.error(error);
    process.exit(1);
  }
}

async function startServer(): Promise<void> {
  validateEnvironment();
  await verifyDatabaseConnection();

  const app = express();
  const server = createServer(app);
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  const isProd = process.env.NODE_ENV === 'production';
  const rawDbUrl = process.env.DATABASE_URL || '';

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());
  app.use(morgan(isProd ? 'combined' : 'dev'));

  // permissive CORS for local dev
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    const isLocalOrigin =
      !origin ||
      /^https?:\/\/localhost(:\d+)?$/.test(origin) ||
      /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin);

    if (!isProd || isLocalOrigin) {
      res.setHeader('Access-Control-Allow-Origin', origin || '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Origin, X-Requested-With, Content-Type, Accept, Authorization, x-dev-user'
      );
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }

    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  const io = setupWebSocketServer(server);
  app.set('io', io);

  app.use('/api', createApiRoutes());

  if (!isProd) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch (viteError) {
      console.error('❌ Failed to initialize Vite dev server middleware:', viteError);
      throw viteError;
    }
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  // must be mounted last
  app.use(errorHandler);

  let isShuttingDown = false;

  const handleGracefulShutdown = async (signal: string) => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;
    console.log(`\n🛑 Received ${signal}. Initiating graceful shutdown...`);

    // force-kill after 10s if something hangs
    const forceExitTimer = setTimeout(() => {
      console.error('⚠️ Graceful shutdown timed out after 10 seconds. Forcing shutdown.');
      process.exit(1);
    }, 10000);
    forceExitTimer.unref();

    try {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => {
          if (err) {
            console.error('❌ Error closing HTTP server:', err);
            return reject(err);
          }
          console.log('✓ HTTP server closed.');
          resolve();
        });
      });

      await new Promise<void>((resolve) => {
        io.close(() => {
          console.log('✓ Socket.io connections closed.');
          resolve();
        });
      });

      await prisma.$disconnect();
      console.log('✓ Prisma database connection disconnected.');

      console.log('✅ Shutdown completed cleanly.');
      process.exit(0);
    } catch (shutdownError) {
      console.error('❌ Error occurred during graceful shutdown:', shutdownError);
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));

  server.listen(PORT, '0.0.0.0', () => {
    console.log('====================================================');
    console.log(`🚀 AlumniConnect Server started successfully`);
    console.log(`   - Environment:   ${process.env.NODE_ENV || 'development'}`);
    console.log(`   - Port:          ${PORT}`);
    console.log(`   - Local URL:     http://localhost:${PORT}`);
    console.log(`   - Database:      ${maskDatabaseUrl(rawDbUrl)}`);
    console.log(`   - WebSockets:    Socket.io ready on path /socket.io/`);
    console.log('====================================================');
  });
}

process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught Exception occurred:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('💥 Unhandled Promise Rejection:', reason);
  process.exit(1);
});

startServer().catch((error) => {
  console.error('💥 Fatal error during server startup:', error);
  process.exit(1);
});
