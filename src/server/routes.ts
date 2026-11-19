import { Router, Response } from 'express';
import jwt from 'jsonwebtoken';
import prisma from './prisma.js';
import {
  authMiddleware,
  requireRole,
  validateBody,
  validateQuery,
  JWT_SECRET,
} from './middleware.js';
import { AuthenticatedRequest } from './types.js';
import {
  createBookingSchema,
  submitReferralSchema,
  getJobsQuerySchema,
  createReviewSchema,
  updateUserProfileSchema,
  registerSchema,
  loginSchema,
} from './validators.js';
import {
  registerHandler,
  loginHandler,
  refreshTokenHandler,
  getMeHandler,
} from './controllers/auth.controller.js';
import {
  createBookingHandler,
  getUserBookingsHandler,
  completeBookingHandler,
} from './controllers/bookings.controller.js';
import {
  getJobsHandler,
  submitReferralHandler,
} from './controllers/jobs.controller.js';
import { submitReviewHandler } from './controllers/reviews.controller.js';
import {
  getUserProfileHandler,
  updateUserProfileHandler,
  getMentorshipSlotsHandler,
  getAllUsersHandler,
} from './controllers/users.controller.js';

const router = Router();

// Auth
router.post('/auth/register', validateBody(registerSchema), registerHandler);
router.post('/auth/login', validateBody(loginSchema), loginHandler);
router.post('/auth/refresh', refreshTokenHandler);
router.get('/auth/me', authMiddleware, getMeHandler);

// Dev-only token generator for testing different user roles
router.post('/auth/token', async (req, res, next) => {
  try {
    const { userId } = req.body;
    const targetId = userId || 'u-alex-student';

    const user = await prisma.user.findUnique({
      where: { id: targetId },
    });

    if (!user) {
      res.status(404).json({ success: false, error: `User with id '${targetId}' not found.` });
      return;
    }

    const payload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      token,
      user: payload,
    });
  } catch (err) {
    next(err);
  }
});

// Bookings
router.post(
  '/bookings/create',
  authMiddleware,
  requireRole('STUDENT', 'ADMIN'),
  validateBody(createBookingSchema),
  createBookingHandler
);

router.get('/bookings/user', authMiddleware, getUserBookingsHandler);
router.patch('/bookings/:id/complete', authMiddleware, completeBookingHandler);

// Slots & user directory
router.get('/slots', authMiddleware, getMentorshipSlotsHandler);
router.get('/users', authMiddleware, getAllUsersHandler);

// Jobs & referrals
router.post(
  '/jobs/referral',
  authMiddleware,
  requireRole('STUDENT', 'ADMIN'),
  validateBody(submitReferralSchema),
  submitReferralHandler
);

router.get('/jobs', authMiddleware, validateQuery(getJobsQuerySchema), getJobsHandler);

// Reviews
router.post(
  '/reviews',
  authMiddleware,
  requireRole('STUDENT', 'ADMIN'),
  validateBody(createReviewSchema),
  submitReviewHandler
);

// User profile
router.get('/users/profile', authMiddleware, getUserProfileHandler);
router.patch(
  '/users/profile',
  authMiddleware,
  validateBody(updateUserProfileSchema),
  updateUserProfileHandler
);

// Health check
router.get('/health', async (_req, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    const [userCount, slotCount, bookingCount, messageCount, jobCount, referralCount, reviewCount] =
      await Promise.all([
        prisma.user.count(),
        prisma.mentorshipSlot.count(),
        prisma.booking.count(),
        prisma.message.count(),
        prisma.jobPost.count(),
        prisma.referralApplication.count(),
        prisma.sessionReview.count(),
      ]);

    res.json({
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
      databaseStats: {
        users: userCount,
        slots: slotCount,
        bookings: bookingCount,
        messages: messageCount,
        jobs: jobCount,
        referrals: referralCount,
        reviews: reviewCount,
      },
    });
  } catch (error: any) {
    res.status(503).json({
      status: 'degraded',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  }
});

export function createApiRoutes() {
  return router;
}

export default router;
