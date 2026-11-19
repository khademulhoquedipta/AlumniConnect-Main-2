import { Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { AuthenticatedRequest } from '../types.js';
import { CreateBookingDTO } from '../validators.js';
import {
  NotFoundError,
  ConflictError,
  ValidationError,
  ForbiddenError,
} from '../errors.js';
import { sanitizeUser } from '../utils.js';

export const createBookingHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slotId, topic, agendaText } = req.body as CreateBookingDTO;
    const menteeId = req.user!.id;

    const newBooking = await prisma.$transaction(async (tx) => {
      const slot = await tx.mentorshipSlot.findUnique({
        where: { id: slotId },
        include: { mentor: true },
      });

      if (!slot) {
        throw new NotFoundError('MentorshipSlot', slotId);
      }

      if (slot.status !== 'AVAILABLE') {
        throw new ConflictError('This mentorship slot has already been booked by another student.');
      }

      if (slot.mentorId === menteeId) {
        throw new ValidationError('Alumni mentors cannot book their own mentorship slots.');
      }

      // extra safety check beyond the @unique constraint
      const existingBooking = await tx.booking.findUnique({
        where: { slotId },
      });

      if (existingBooking) {
        throw new ConflictError('A booking record already exists for this slot ID.');
      }

      await tx.mentorshipSlot.update({
        where: { id: slotId },
        data: { status: 'BOOKED' },
      });

      const meetingUrl = `https://zoom.us/j/alumni-${slot.mentorId.substring(0, 6)}-${menteeId.substring(0, 6)}`;

      const booking = await tx.booking.create({
        data: {
          slotId: slot.id,
          menteeId,
          topic,
          agendaText,
          status: 'CONFIRMED',
          meetingUrl,
        },
        include: {
          slot: {
            include: {
              mentor: true,
            },
          },
          mentee: true,
        },
      });

      return booking;
    });

    const formattedBooking = {
      ...newBooking,
      slot: {
        ...newBooking.slot,
        mentor: sanitizeUser(newBooking.slot.mentor),
      },
      mentee: sanitizeUser(newBooking.mentee),
    };

    res.status(201).json({
      success: true,
      message: 'Mentorship session booked successfully.',
      data: {
        booking: formattedBooking,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getUserBookingsHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user!.id;
    const userRole = req.user!.role;
    const now = new Date();

    // students see their bookings, alumni see bookings for their slots, admins see everything
    let whereClause: any = {};
    if (userRole === 'STUDENT') {
      whereClause = { menteeId: userId };
    } else if (userRole === 'ALUMNI') {
      whereClause = { slot: { mentorId: userId } };
    } else if (userRole === 'ADMIN') {
      whereClause = {};
    } else {
      whereClause = { menteeId: userId };
    }

    const bookings = await prisma.booking.findMany({
      where: whereClause,
      include: {
        slot: {
          include: {
            mentor: true,
          },
        },
        mentee: true,
        review: true,
      },
    });

    const populated = bookings.map((booking) => ({
      ...booking,
      slot: {
        ...booking.slot,
        mentor: sanitizeUser(booking.slot.mentor),
      },
      mentee: sanitizeUser(booking.mentee),
      review: booking.review || null,
    }));

    const upcoming: typeof populated = [];
    const pending: typeof populated = [];
    const past: typeof populated = [];

    populated.forEach((b) => {
      const slotEndTime = new Date(b.slot.endTime);

      if (b.status === 'PENDING') {
        pending.push(b);
      } else if (b.status === 'COMPLETED' || slotEndTime < now) {
        past.push(b);
      } else if (b.status === 'CONFIRMED' && slotEndTime >= now) {
        upcoming.push(b);
      } else {
        past.push(b);
      }
    });

    upcoming.sort(
      (a, b) =>
        new Date(a.slot.startTime).getTime() - new Date(b.slot.startTime).getTime()
    );
    pending.sort(
      (a, b) =>
        new Date(a.slot.startTime).getTime() - new Date(b.slot.startTime).getTime()
    );
    // most recent past sessions first
    past.sort(
      (a, b) =>
        new Date(b.slot.startTime).getTime() - new Date(a.slot.startTime).getTime()
    );

    res.status(200).json({
      success: true,
      data: {
        summary: {
          total: populated.length,
          upcomingCount: upcoming.length,
          pendingCount: pending.length,
          pastCount: past.length,
        },
        upcoming,
        pending,
        past,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const completeBookingHandler = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bookingId = req.params.id;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        slot: {
          include: { mentor: true },
        },
        mentee: true,
      },
    });

    if (!booking) {
      throw new NotFoundError('Booking', bookingId);
    }

    const isAuthorized =
      booking.menteeId === req.user!.id ||
      booking.slot.mentorId === req.user!.id ||
      req.user!.role === 'ADMIN';

    if (!isAuthorized) {
      throw new ForbiddenError('Not authorized to complete this session.');
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'COMPLETED' },
      include: {
        slot: {
          include: { mentor: true },
        },
        mentee: true,
        review: true,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Mentorship session marked as completed.',
      data: {
        ...updatedBooking,
        slot: {
          ...updatedBooking.slot,
          mentor: sanitizeUser(updatedBooking.slot.mentor),
        },
        mentee: sanitizeUser(updatedBooking.mentee),
      },
    });
  } catch (error) {
    next(error);
  }
};
