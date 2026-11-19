export const PRISMA_SCHEMA_CODE = `// AlumniConnect - PostgreSQL Database Schema via Prisma ORM
// Senior Backend Architecture Specification
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ------------------------------------------------------------------------------
// ENUMS
// ------------------------------------------------------------------------------

enum Role {
  STUDENT
  ALUMNI
  ADMIN
}

enum SlotStatus {
  AVAILABLE
  BOOKED
  CANCELLED
}

enum BookingStatus {
  PENDING
  CONFIRMED
  COMPLETED
  CANCELLED
  REJECTED
}

enum ApplicationStatus {
  PENDING
  REVIEWING
  ACCEPTED
  REJECTED
}

// ------------------------------------------------------------------------------
// MODELS
// ------------------------------------------------------------------------------

/// Represents registered users of the platform across Student, Alumni, and Admin roles.
model User {
  id                   String                @id @default(uuid())
  email                String                @unique
  name                 String
  role                 Role                  @default(STUDENT)
  avatar               String?
  bio                  String?               @db.Text
  company              String?
  title                String?
  tags                 String[]              @default([]) // Native PostgreSQL text array
  createdAt            DateTime              @default(now())
  updatedAt            DateTime              @updatedAt

  // Mentorship Relations
  mentorshipSlots      MentorshipSlot[]      @relation("MentorSlots")
  bookingsAsMentee     Booking[]             @relation("MenteeBookings")

  // Messaging Relations
  sentMessages         Message[]             @relation("SentMessages")
  receivedMessages     Message[]             @relation("ReceivedMessages")

  // Career & Referral Relations
  jobPosts             JobPost[]             @relation("AlumniJobPosts")
  referralApplications ReferralApplication[] @relation("ApplicantReferrals")

  @@index([role])
  @@index([company])
  @@map("users")
}

/// Available or booked time slots published by Alumni mentors.
model MentorshipSlot {
  id        String     @id @default(uuid())
  mentorId  String
  mentor    User       @relation("MentorSlots", fields: [mentorId], references: [id], onDelete: Cascade)
  startTime DateTime
  endTime   DateTime
  status    SlotStatus @default(AVAILABLE)
  topic     String
  createdAt DateTime   @default(now())
  updatedAt DateTime   @updatedAt

  // 1-to-1 relation with Booking (one slot maps to one booking when booked)
  booking   Booking?

  @@index([mentorId])
  @@index([status, startTime])
  @@map("mentorship_slots")
}

/// Mentorship session booked by a student for a specific mentorship slot.
model Booking {
  id         String        @id @default(uuid())
  slotId     String        @unique
  slot       MentorshipSlot @relation(fields: [slotId], references: [id], onDelete: Restrict)
  menteeId   String
  mentee     User          @relation("MenteeBookings", fields: [menteeId], references: [id], onDelete: Cascade)
  topic      String
  agendaText String        @db.Text
  status     BookingStatus @default(PENDING)
  meetingUrl String?
  createdAt  DateTime      @default(now())
  updatedAt  DateTime      @updatedAt

  // 1-to-1 relation with SessionReview
  review     SessionReview?

  @@index([menteeId])
  @@index([status])
  @@index([createdAt])
  @@map("bookings")
}

/// Direct messages between users (e.g. mentee and mentor coordination).
model Message {
  id         String   @id @default(uuid())
  senderId   String
  sender     User     @relation("SentMessages", fields: [senderId], references: [id], onDelete: Cascade)
  receiverId String
  receiver   User     @relation("ReceivedMessages", fields: [receiverId], references: [id], onDelete: Cascade)
  content    String   @db.Text
  isRead     Boolean  @default(false)
  createdAt  DateTime @default(now())

  @@index([senderId, receiverId])
  @@index([receiverId, isRead])
  @@index([createdAt])
  @@map("messages")
}

/// Job openings posted by alumni offering direct referral opportunities.
model JobPost {
  id                  String                @id @default(uuid())
  posterId            String
  poster              User                  @relation("AlumniJobPosts", fields: [posterId], references: [id], onDelete: Cascade)
  title               String
  company             String
  location            String?
  description         String                @db.Text
  responsibilities    String[]              @default([])
  maxReferrals        Int                   @default(5)
  remainingReferrals  Int                   @default(5)
  deadline            DateTime
  createdAt           DateTime              @default(now())
  updatedAt           DateTime              @updatedAt

  // Applications submitted for this job
  applications        ReferralApplication[]

  @@index([posterId])
  @@index([company])
  @@index([deadline])
  @@map("job_posts")
}

/// Student applications seeking alumni referral for a specific JobPost.
model ReferralApplication {
  id          String            @id @default(uuid())
  jobId       String
  job         JobPost           @relation(fields: [jobId], references: [id], onDelete: Cascade)
  applicantId String
  applicant   User              @relation("ApplicantReferrals", fields: [applicantId], references: [id], onDelete: Cascade)
  coverNote   String            @db.Text
  resumeUrl   String
  status      ApplicationStatus @default(PENDING)
  createdAt   DateTime          @default(now())
  updatedAt   DateTime          @updatedAt

  // Compound uniqueness prevents duplicate referral requests
  @@unique([jobId, applicantId])
  @@index([jobId])
  @@index([applicantId])
  @@index([status])
  @@map("referral_applications")
}

/// Post-mentorship reviews & ratings (1 to 5 stars) left upon session completion.
model SessionReview {
  id         String   @id @default(uuid())
  bookingId  String   @unique
  booking    Booking  @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  rating     Int      // Constrained in business logic: 1..5
  reviewText String?  @db.Text
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([bookingId])
  @@index([rating])
  @@map("session_reviews")
}`;

export const TYPESCRIPT_INTERFACES_CODE = `// AlumniConnect - TypeScript Interfaces for Prisma Models & Domain Types
export type Role = 'STUDENT' | 'ALUMNI' | 'ADMIN';
export type SlotStatus = 'AVAILABLE' | 'BOOKED' | 'CANCELLED';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'REJECTED';
export type ApplicationStatus = 'PENDING' | 'REVIEWING' | 'ACCEPTED' | 'REJECTED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatar: string | null;
  bio: string | null;
  company: string | null;
  title: string | null;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MentorshipSlot {
  id: string;
  mentorId: string;
  startTime: Date;
  endTime: Date;
  status: SlotStatus;
  topic: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Booking {
  id: string;
  slotId: string;
  menteeId: string;
  topic: string;
  agendaText: string;
  status: BookingStatus;
  meetingUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: Date;
}

export interface JobPost {
  id: string;
  posterId: string;
  title: string;
  company: string;
  location: string | null;
  description: string;
  responsibilities: string[];
  maxReferrals: number;
  remainingReferrals: number;
  deadline: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReferralApplication {
  id: string;
  jobId: string;
  applicantId: string;
  coverNote: string;
  resumeUrl: string;
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionReview {
  id: string;
  bookingId: string;
  rating: number; // 1 to 5 integer
  reviewText: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Relational Composite Payloads
export interface BookingWithDetails extends Booking {
  slot: MentorshipSlot & { mentor: User };
  mentee: User;
  review?: SessionReview | null;
}

export interface JobPostWithPoster extends JobPost {
  poster: User;
  applicationsCount?: number;
}`;

export const API_ENDPOINTS_CODE = `// AlumniConnect - REST API Route Handlers (Express / Node.js + TypeScript)
// Validated with Zod schemas & protected by JWT/RBAC role check middleware
import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authMiddleware, requireRole } from '../middleware/auth';

const router = Router();

// ------------------------------------------------------------------------------
// 1. POST /api/bookings/create
// ------------------------------------------------------------------------------
const createBookingSchema = z.object({
  slotId: z.string().uuid(),
  topic: z.string().min(3).max(100),
  agendaText: z.string().min(10).max(1000),
});

router.post('/bookings/create', authMiddleware, requireRole('STUDENT'), async (req: Request, res: Response) => {
  const { slotId, topic, agendaText } = createBookingSchema.parse(req.body);
  const menteeId = req.user.id;

  // Transaction guarantees no double-booking race condition
  const booking = await prisma.$transaction(async (tx) => {
    const slot = await tx.mentorshipSlot.findUnique({ where: { id: slotId } });
    if (!slot || slot.status !== 'AVAILABLE') {
      throw new Error('Slot is no longer available');
    }

    await tx.mentorshipSlot.update({
      where: { id: slotId },
      data: { status: 'BOOKED' },
    });

    return tx.booking.create({
      data: {
        slotId,
        menteeId,
        topic,
        agendaText,
        status: 'CONFIRMED',
        meetingUrl: \`https://zoom.us/j/alumni-\${slot.mentorId}-\${menteeId}\`,
      },
      include: {
        slot: { include: { mentor: true } },
        mentee: true,
      },
    });
  });

  return res.status(201).json({ success: true, data: booking });
});

// ------------------------------------------------------------------------------
// 2. GET /api/bookings/user
// ------------------------------------------------------------------------------
router.get('/bookings/user', authMiddleware, async (req: Request, res: Response) => {
  const userId = req.user.id;
  const isMentor = req.user.role === 'ALUMNI';
  const now = new Date();

  const whereClause = isMentor
    ? { slot: { mentorId: userId } }
    : { menteeId: userId };

  const bookings = await prisma.booking.findMany({
    where: whereClause,
    include: {
      slot: { include: { mentor: true } },
      mentee: true,
      review: true,
    },
    orderBy: { slot: { startTime: 'asc' } },
  });

  const upcoming = bookings.filter(b => b.status === 'CONFIRMED' && b.slot.endTime >= now);
  const pending = bookings.filter(b => b.status === 'PENDING');
  const past = bookings.filter(b => b.status === 'COMPLETED' || b.slot.endTime < now);

  return res.json({ success: true, data: { upcoming, pending, past } });
});

// ------------------------------------------------------------------------------
// 3. POST /api/jobs/referral
// ------------------------------------------------------------------------------
const submitReferralSchema = z.object({
  jobId: z.string().uuid(),
  coverNote: z.string().min(20).max(1500),
  resumeUrl: z.string().url(),
});

router.post('/jobs/referral', authMiddleware, requireRole('STUDENT'), async (req: Request, res: Response) => {
  const { jobId, coverNote, resumeUrl } = submitReferralSchema.parse(req.body);
  const applicantId = req.user.id;

  const application = await prisma.$transaction(async (tx) => {
    const job = await tx.jobPost.findUnique({ where: { id: jobId } });
    if (!job || job.remainingReferrals <= 0 || new Date(job.deadline) < new Date()) {
      throw new Error('Referral quota reached or application deadline passed');
    }

    // Atomic decrement of remaining quota
    await tx.jobPost.update({
      where: { id: jobId },
      data: { remainingReferrals: { decrement: 1 } },
    });

    return tx.referralApplication.create({
      data: { jobId, applicantId, coverNote, resumeUrl, status: 'PENDING' },
    });
  });

  return res.status(201).json({ success: true, data: application });
});

// ------------------------------------------------------------------------------
// 4. GET /api/jobs
// ------------------------------------------------------------------------------
router.get('/jobs', authMiddleware, async (req: Request, res: Response) => {
  const { search, company } = req.query;

  const jobs = await prisma.jobPost.findMany({
    where: {
      ...(search ? {
        OR: [
          { title: { contains: String(search), mode: 'insensitive' } },
          { description: { contains: String(search), mode: 'insensitive' } },
        ]
      } : {}),
      ...(company ? { company: { contains: String(company), mode: 'insensitive' } } : {}),
    },
    include: {
      poster: { select: { id: true, name: true, avatar: true, company: true, title: true } },
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return res.json({ success: true, data: jobs });
});

// ------------------------------------------------------------------------------
// 5. POST /api/reviews
// ------------------------------------------------------------------------------
const createReviewSchema = z.object({
  bookingId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  reviewText: z.string().max(1000).optional(),
});

router.post('/reviews', authMiddleware, requireRole('STUDENT'), async (req: Request, res: Response) => {
  const { bookingId, rating, reviewText } = createReviewSchema.parse(req.body);
  const menteeId = req.user.id;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { slot: true },
  });

  if (!booking || booking.menteeId !== menteeId) {
    return res.status(403).json({ error: 'Unauthorized to review this booking' });
  }

  const review = await prisma.sessionReview.create({
    data: { bookingId, rating, reviewText },
  });

  // Calculate updated mentor aggregate rating
  const mentorReviews = await prisma.sessionReview.aggregate({
    where: { booking: { slot: { mentorId: booking.slot.mentorId } } },
    _avg: { rating: true },
    _count: { rating: true },
  });

  return res.status(201).json({
    success: true,
    data: {
      review,
      mentorAverageRating: mentorReviews._avg.rating,
      totalReviews: mentorReviews._count.rating,
    },
  });
});

export default router;`;

export const SOCKET_IO_SERVER_CODE = `// AlumniConnect - Socket.io 1-on-1 Real-Time Messaging Server in TypeScript
// - JWT Handshake Authentication
// - Private User Rooms ('user:<userId>')
// - send_message with PostgreSQL DB persistence & instant delivery status
// - typing_start / typing_stop indicator events
import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface SocketData {
  user: AuthUser;
}

const sendMessageSchema = z.object({
  receiverId: z.string().uuid(),
  content: z.string().min(1).max(2000),
});

export function setupSocketServer(httpServer: HttpServer) {
  const io = new Server<{}, {}, {}, SocketData>(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
  });

  // Active socket tracking: userId -> Set of active socket IDs
  const onlineUsers = new Map<string, Set<string>>();

  // 1. Authenticate incoming socket connections using JWT
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.split(' ')[1];
      if (!token) return next(new Error('Authentication failed: Missing JWT token'));

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;
      socket.data.user = decoded;
      return next();
    } catch (err: any) {
      return next(new Error('Authentication failed: ' + err.message));
    }
  });

  // 2. Connection Lifecycle
  io.on('connection', (socket: Socket) => {
    const user = socket.data.user as AuthUser;
    const userRoom = \`user:\${user.id}\`;

    // Join private user room based on User ID
    socket.join(userRoom);

    // Track active connection
    if (!onlineUsers.has(user.id)) onlineUsers.set(user.id, new Set());
    onlineUsers.get(user.id)!.add(socket.id);

    // Notify peers user is online
    io.emit('presence_update', { userId: user.id, isOnline: true });

    // --------------------------------------------------------------------------
    // 3. Handle 'send_message' event
    // --------------------------------------------------------------------------
    socket.on('send_message', async (payload, callback) => {
      try {
        const { receiverId, content } = sendMessageSchema.parse(payload);

        // Save message to PostgreSQL DB
        const savedMessage = await prisma.message.create({
          data: {
            senderId: user.id,
            receiverId,
            content,
            isRead: false,
          },
        });

        const receiverRoom = \`user:\${receiverId}\`;
        const isReceiverOnline = (onlineUsers.get(receiverId)?.size ?? 0) > 0;

        // Emit 'receive_message' to receiver if online
        io.to(receiverRoom).emit('receive_message', savedMessage);

        // Emit delivery status update to sender
        socket.emit('message_status_update', {
          messageId: savedMessage.id,
          status: isReceiverOnline ? 'DELIVERED' : 'SENT',
        });

        // Acknowledge to sender callback
        callback?.({ success: true, data: savedMessage });
      } catch (error: any) {
        callback?.({ success: false, error: error.message });
      }
    });

    // --------------------------------------------------------------------------
    // 4. Handle 'typing_indicator' events
    // --------------------------------------------------------------------------
    socket.on('typing_start', ({ receiverId }: { receiverId: string }) => {
      io.to(\`user:\${receiverId}\`).emit('user_typing', {
        senderId: user.id,
        isTyping: true,
      });
    });

    socket.on('typing_stop', ({ receiverId }: { receiverId: string }) => {
      io.to(\`user:\${receiverId}\`).emit('user_typing', {
        senderId: user.id,
        isTyping: false,
      });
    });

    // --------------------------------------------------------------------------
    // 5. Handle Disconnect
    // --------------------------------------------------------------------------
    socket.on('disconnect', () => {
      const userSockets = onlineUsers.get(user.id);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(user.id);
          io.emit('presence_update', { userId: user.id, isOnline: false });
        }
      }
    });
  });

  return io;
}`;

export const POSTGRESQL_DDL_SQL = `-- PostgreSQL Production DDL for AlumniConnect
CREATE TYPE "Role" AS ENUM ('STUDENT', 'ALUMNI', 'ADMIN');
CREATE TYPE "SlotStatus" AS ENUM ('AVAILABLE', 'BOOKED', 'CANCELLED');
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED');
CREATE TYPE "ApplicationStatus" AS ENUM ('PENDING', 'REVIEWING', 'ACCEPTED', 'REJECTED');

-- Users table
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "email" TEXT NOT NULL UNIQUE,
    "name" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'STUDENT',
    "avatar" TEXT,
    "bio" TEXT,
    "company" TEXT,
    "title" TEXT,
    "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "users_role_idx" ON "users"("role");
CREATE INDEX "users_company_idx" ON "users"("company");

-- Mentorship Slots
CREATE TABLE "mentorship_slots" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "mentorId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "status" "SlotStatus" NOT NULL DEFAULT 'AVAILABLE',
    "topic" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "mentorship_slots_mentorId_idx" ON "mentorship_slots"("mentorId");
CREATE INDEX "mentorship_slots_status_startTime_idx" ON "mentorship_slots"("status", "startTime");

-- Bookings
CREATE TABLE "bookings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "slotId" TEXT NOT NULL UNIQUE REFERENCES "mentorship_slots"("id") ON DELETE RESTRICT,
    "menteeId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "topic" TEXT NOT NULL,
    "agendaText" TEXT NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "meetingUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "bookings_menteeId_idx" ON "bookings"("menteeId");
CREATE INDEX "bookings_status_idx" ON "bookings"("status");
CREATE INDEX "bookings_createdAt_idx" ON "bookings"("createdAt");

-- Messages
CREATE TABLE "messages" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "senderId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "receiverId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "content" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "messages_senderId_receiverId_idx" ON "messages"("senderId", "receiverId");
CREATE INDEX "messages_receiverId_isRead_idx" ON "messages"("receiverId", "isRead");
CREATE INDEX "messages_createdAt_idx" ON "messages"("createdAt");

-- Job Posts
CREATE TABLE "job_posts" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "posterId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "title" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "location" TEXT,
    "description" TEXT NOT NULL,
    "responsibilities" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "maxReferrals" INTEGER NOT NULL DEFAULT 5,
    "remainingReferrals" INTEGER NOT NULL DEFAULT 5,
    "deadline" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "job_posts_posterId_idx" ON "job_posts"("posterId");
CREATE INDEX "job_posts_company_idx" ON "job_posts"("company");
CREATE INDEX "job_posts_deadline_idx" ON "job_posts"("deadline");

-- Referral Applications
CREATE TABLE "referral_applications" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "jobId" TEXT NOT NULL REFERENCES "job_posts"("id") ON DELETE CASCADE,
    "applicantId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
    "coverNote" TEXT NOT NULL,
    "resumeUrl" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "uq_job_applicant" UNIQUE ("jobId", "applicantId")
);
CREATE INDEX "referral_applications_jobId_idx" ON "referral_applications"("jobId");
CREATE INDEX "referral_applications_applicantId_idx" ON "referral_applications"("applicantId");
CREATE INDEX "referral_applications_status_idx" ON "referral_applications"("status");

-- Session Reviews
CREATE TABLE "session_reviews" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "bookingId" TEXT NOT NULL UNIQUE REFERENCES "bookings"("id") ON DELETE CASCADE,
    "rating" INTEGER NOT NULL CHECK ("rating" >= 1 AND "rating" <= 5),
    "reviewText" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "session_reviews_bookingId_idx" ON "session_reviews"("bookingId");
CREATE INDEX "session_reviews_rating_idx" ON "session_reviews"("rating");`;
