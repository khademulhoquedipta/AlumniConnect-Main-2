import { z } from 'zod';

// Auth

export const registerSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['STUDENT', 'ALUMNI']),
});

export type RegisterDTO = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email('Valid email address is required'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginDTO = z.infer<typeof loginSchema>;

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type RefreshTokenDTO = z.infer<typeof refreshTokenSchema>;

// Bookings

export const createBookingSchema = z.object({
  slotId: z
    .string()
    .uuid({ message: 'slotId must be a valid UUID' })
    .or(z.string().min(1, 'slotId is required')),
  topic: z
    .string()
    .min(3, 'Topic must be at least 3 characters')
    .max(100, 'Topic must not exceed 100 characters'),
  agendaText: z
    .string()
    .min(10, 'Agenda notes must be at least 10 characters long')
    .max(1000, 'Agenda notes must not exceed 1000 characters'),
});

export type CreateBookingDTO = z.infer<typeof createBookingSchema>;

// Jobs & referrals

export const getJobsQuerySchema = z.object({
  search: z.string().optional(),
  company: z.string().optional(),
  role: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export type GetJobsQueryDTO = z.infer<typeof getJobsQuerySchema>;

export const submitReferralSchema = z.object({
  jobId: z
    .string()
    .uuid({ message: 'jobId must be a valid UUID' })
    .or(z.string().min(1, 'jobId is required')),
  coverNote: z
    .string()
    .min(20, 'Cover note must be at least 20 characters to explain your qualifications')
    .max(1500, 'Cover note cannot exceed 1500 characters'),
  resumeUrl: z
    .string()
    .url({ message: 'resumeUrl must be a valid HTTP or HTTPS URL' }),
});

export type SubmitReferralDTO = z.infer<typeof submitReferralSchema>;

// User profile

export const updateUserProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80).optional(),
  bio: z.string().max(1000, 'Bio cannot exceed 1000 characters').optional().nullable(),
  title: z.string().max(100, 'Title cannot exceed 100 characters').optional().nullable(),
  company: z.string().max(100, 'Company cannot exceed 100 characters').optional().nullable(),
  tags: z.array(z.string().min(1).max(30)).max(15, 'Maximum 15 tags allowed').optional(),
  avatar: z.string().url().optional().nullable().or(z.literal('')),
});

export type UpdateUserProfileDTO = z.infer<typeof updateUserProfileSchema>;

// Reviews

export const createReviewSchema = z.object({
  bookingId: z
    .string()
    .uuid({ message: 'bookingId must be a valid UUID' })
    .or(z.string().min(1, 'bookingId is required')),
  rating: z
    .number()
    .int({ message: 'Rating must be an integer' })
    .min(1, { message: 'Rating must be at least 1 star' })
    .max(5, { message: 'Rating cannot exceed 5 stars' }),
  reviewText: z
    .string()
    .max(1000, 'Review text cannot exceed 1000 characters')
    .optional(),
});

export type CreateReviewDTO = z.infer<typeof createReviewSchema>;

// WebSocket messaging

export const sendMessageSocketSchema = z.object({
  receiverId: z.string().min(1, 'receiverId is required'),
  content: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(2000, 'Message cannot exceed 2000 characters'),
});

export type SendMessageSocketDTO = z.infer<typeof sendMessageSocketSchema>;

export const typingIndicatorSchema = z.object({
  receiverId: z.string().min(1, 'receiverId is required'),
  isTyping: z.boolean(),
});

export type TypingIndicatorDTO = z.infer<typeof typingIndicatorSchema>;

export const markAsReadSchema = z.object({
  messageIds: z.array(z.string()).min(1, 'At least one messageId is required'),
  senderId: z.string().min(1, 'senderId is required'),
});

export type MarkAsReadDTO = z.infer<typeof markAsReadSchema>;
