import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../prisma.js';
import { ConflictError, UnauthorizedError, NotFoundError } from '../errors.js';
import { AuthenticatedRequest, AuthUserPayload } from '../types.js';
import { RegisterDTO, LoginDTO } from '../validators.js';
import { JWT_SECRET, JWT_REFRESH_SECRET } from '../middleware.js';
import { sanitizeUser } from '../utils.js';

function generateTokens(payload: AuthUserPayload) {
  const accessToken = jwt.sign(
    {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    },
    JWT_SECRET,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign(
    {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    },
    JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
}

export const registerHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password, name, role } = req.body as RegisterDTO;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw new ConflictError(`User with email '${normalizedEmail}' already exists.`);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const newUser = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        name: name.trim(),
        role,
        tags: '[]',
      },
    });

    const payload: AuthUserPayload = {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role as any,
    };
    const { accessToken, refreshToken } = generateTokens(payload);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: {
        user: sanitizeUser(newUser),
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const loginHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body as LoginDTO;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const payload: AuthUserPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as any,
    };
    const { accessToken, refreshToken } = generateTokens(payload);

    res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        user: sanitizeUser(user),
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const refreshTokenHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const refreshToken =
      req.body?.refreshToken ||
      (req.headers['x-refresh-token'] as string | undefined);

    if (!refreshToken) {
      throw new UnauthorizedError('Refresh token is required.');
    }

    let decoded: AuthUserPayload;
    try {
      decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as AuthUserPayload;
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token. Please sign in again.');
    }

    // make sure the user still exists (could have been deleted/deactivated)
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user) {
      throw new UnauthorizedError('User account not found or deactivated.');
    }

    const payload: AuthUserPayload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as any,
    };
    const tokens = generateTokens(payload);

    res.status(200).json({
      success: true,
      message: 'Tokens refreshed successfully.',
      data: {
        user: sanitizeUser(user),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMeHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required.');
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      throw new NotFoundError('User', req.user.id);
    }

    res.status(200).json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};
