import { Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { AuthenticatedRequest } from '../types.js';
import { NotFoundError, UnauthorizedError } from '../errors.js';
import { UpdateUserProfileDTO } from '../validators.js';
import { sanitizeUser } from '../utils.js';

export const getUserProfileHandler = async (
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
      data: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfileHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required.');
    }

    const { name, bio, title, company, tags, avatar } = req.body as UpdateUserProfileDTO;
    const updateData: any = {};

    if (name !== undefined) updateData.name = name.trim();
    if (bio !== undefined) updateData.bio = bio;
    if (title !== undefined) updateData.title = title;
    if (company !== undefined) updateData.company = company;
    if (tags !== undefined) updateData.tags = JSON.stringify(tags);
    if (avatar !== undefined) updateData.avatar = avatar;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: sanitizeUser(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};

export const getMentorshipSlotsHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const slots = await prisma.mentorshipSlot.findMany({
      include: {
        mentor: true,
        booking: true,
      },
      orderBy: { startTime: 'asc' },
    });

    const sanitizedSlots = slots.map((s) => ({
      ...s,
      mentor: sanitizeUser(s.mentor),
    }));

    res.status(200).json({
      success: true,
      data: sanitizedSlots,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsersHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const role = req.query.role as string | undefined;
    const where = role ? { role } : {};

    const users = await prisma.user.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    res.status(200).json({
      success: true,
      data: users.map((u) => sanitizeUser(u)),
    });
  } catch (error) {
    next(error);
  }
};
