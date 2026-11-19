import { Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { AuthenticatedRequest } from '../types.js';
import { CreateReviewDTO } from '../validators.js';
import {
  NotFoundError,
  ForbiddenError,
  ValidationError,
  ConflictError,
} from '../errors.js';

export const submitReviewHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { bookingId, rating, reviewText } = req.body as CreateReviewDTO;
    const currentUserId = req.user!.id;

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: {
          slot: {
            include: { mentor: true },
          },
          review: true,
        },
      });

      if (!booking) {
        throw new NotFoundError('Booking', bookingId);
      }

      // only the student who attended (or an admin) can leave a review
      if (booking.menteeId !== currentUserId && req.user!.role !== 'ADMIN') {
        throw new ForbiddenError('You are not authorized to submit a review for this booking session.');
      }

      const slotEndTime = new Date(booking.slot.endTime);
      const isPastSession = slotEndTime < new Date();

      if (booking.status !== 'COMPLETED' && !isPastSession) {
        throw new ValidationError('Feedback can only be submitted for completed mentorship sessions.');
      }

      if (booking.review) {
        throw new ConflictError('A review has already been submitted for this mentorship session.');
      }

      const newReview = await tx.sessionReview.create({
        data: {
          bookingId,
          rating,
          reviewText: reviewText?.trim() || null,
        },
      });

      // auto-complete the booking if it wasn't already
      if (booking.status !== 'COMPLETED') {
        await tx.booking.update({
          where: { id: bookingId },
          data: { status: 'COMPLETED' },
        });
      }

      // recalculate mentor aggregate rating
      const mentorId = booking.slot.mentorId;
      const mentorAggregate = await tx.sessionReview.aggregate({
        where: {
          booking: {
            slot: {
              mentorId,
            },
          },
        },
        _avg: {
          rating: true,
        },
        _count: {
          rating: true,
        },
      });

      const allMentorReviews = await tx.sessionReview.findMany({
        where: {
          booking: {
            slot: {
              mentorId,
            },
          },
        },
        select: {
          rating: true,
        },
      });

      const totalReviews = mentorAggregate._count.rating;
      const averageRating =
        mentorAggregate._avg.rating !== null
          ? Number(mentorAggregate._avg.rating.toFixed(2))
          : rating;

      const starDistribution: Record<1 | 2 | 3 | 4 | 5, number> = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
      };

      allMentorReviews.forEach((r) => {
        if (r.rating >= 1 && r.rating <= 5) {
          starDistribution[r.rating as 1 | 2 | 3 | 4 | 5]++;
        }
      });

      return {
        review: newReview,
        mentorStats: {
          mentorId,
          mentorName: booking.slot.mentor.name || 'Alumni Mentor',
          averageRating,
          totalReviews,
          starDistribution,
        },
      };
    });

    res.status(201).json({
      success: true,
      message: 'Session review submitted successfully and mentor metrics updated.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
