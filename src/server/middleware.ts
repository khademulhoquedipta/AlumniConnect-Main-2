import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ZodSchema, ZodError } from 'zod';
import prisma from './prisma.js';
import { AppError } from './errors.js';
import { AuthenticatedRequest, AuthUserPayload } from './types.js';
import { Role } from '../types/schema.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'alumniconnect_dev_secret_key_2026';
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'alumniconnect_dev_refresh_secret_key_2026';

// In dev mode, if no token is provided we auto-auth as the default seed user
// so you don't need to grab a JWT just to hit endpoints locally.
export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const isDev = process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;
      if (isDev) {
        const fallbackUser = await prisma.user.findUnique({
          where: { id: 'u-alex-student' },
        });

        if (fallbackUser) {
          req.user = {
            id: fallbackUser.id,
            email: fallbackUser.email,
            name: fallbackUser.name,
            role: fallbackUser.role as Role,
          };
          return next();
        }
      }

      res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication token is required. Please sign in.',
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUserPayload;
    req.user = decoded;
    return next();
  } catch (err: any) {
    res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Invalid or expired authentication token. Please sign in again.',
    });
  }
};

export const requireRole = (...allowedRoles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized',
        message: 'Authentication required to access this endpoint.',
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: `Access denied. Endpoint requires one of roles: [${allowedRoles.join(
          ', '
        )}], but your current role is '${req.user.role}'.`,
      });
      return;
    }

    next();
  };
};

export const validateBody = <T>(schema: ZodSchema<T>) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        }));
        res.status(400).json({
          success: false,
          error: 'Validation Error',
          message: 'The request payload failed validation checks.',
          details: issues,
        });
        return;
      }
      next(error);
    }
  };
};

export const validateQuery = <T>(schema: ZodSchema<T>) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    try {
      req.query = schema.parse(req.query) as any;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues.map((i) => ({
          parameter: i.path.join('.'),
          message: i.message,
        }));
        res.status(400).json({
          success: false,
          error: 'Query Parameter Error',
          message: 'Invalid query parameters provided.',
          details: issues,
        });
        return;
      }
      next(error);
    }
  };
};

export const errorHandler = (
  err: any,
  _req: AuthenticatedRequest,
  res: Response,
  _next: NextFunction
): void => {
  console.error('[API Error]:', err);

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: err.constructor.name,
      message: err.message,
    });
    return;
  }

  // Prisma unique constraint violation
  if (err?.code === 'P2002') {
    const target = Array.isArray(err.meta?.target)
      ? err.meta.target.join(', ')
      : err.meta?.target || 'field';
    res.status(409).json({
      success: false,
      error: 'ConflictError',
      message: `A record with this ${target} already exists.`,
    });
    return;
  }

  // Prisma record not found
  if (err?.code === 'P2025') {
    res.status(404).json({
      success: false,
      error: 'NotFoundError',
      message: (err.meta?.cause as string) || 'Requested record was not found.',
    });
    return;
  }

  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: err.name || 'ServerError',
    message,
    ...(process.env.NODE_ENV !== 'production' ? { stack: err.stack } : {}),
  });
};
