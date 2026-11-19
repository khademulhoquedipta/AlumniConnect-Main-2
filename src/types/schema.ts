// 1. ENUMS
export type Role = 'STUDENT' | 'ALUMNI' | 'ADMIN';

export const RoleEnum = {
  STUDENT: 'STUDENT',
  ALUMNI: 'ALUMNI',
  ADMIN: 'ADMIN',
} as const;

export type SlotStatus = 'AVAILABLE' | 'BOOKED' | 'CANCELLED';

export const SlotStatusEnum = {
  AVAILABLE: 'AVAILABLE',
  BOOKED: 'BOOKED',
  CANCELLED: 'CANCELLED',
} as const;

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'REJECTED';

export const BookingStatusEnum = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  REJECTED: 'REJECTED',
} as const;

export type ApplicationStatus = 'PENDING' | 'REVIEWING' | 'ACCEPTED' | 'REJECTED';

export const ApplicationStatusEnum = {
  PENDING: 'PENDING',
  REVIEWING: 'REVIEWING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
} as const;

// 2. CORE DATABASE MODEL INTERFACES
/**
 * Core User entity spanning Students, Alumni mentors, and Administrators.
 */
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

/**
 * Mentorship slots published by Alumni for student bookings.
 */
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

/**
 * Mentorship session booking submitted by a student for an available slot.
 */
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

/**
 * Direct messages between Alumni and Students.
 */
export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: Date;
}

/**
 * Alumni job opening with exclusive referral quotas.
 */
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

/**
 * Student application requesting a job referral.
 */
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

/**
 * Post-session reviews left by mentees.
 */
export interface SessionReview {
  id: string;
  bookingId: string;
  rating: number; // 1 to 5 integer
  reviewText: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// 3. RELATIONAL COMPOSITE TYPES (Aggregated Payloads)
export interface MentorshipSlotWithMentor extends MentorshipSlot {
  mentor: User;
  booking?: Booking | null;
}

export interface BookingWithDetails extends Booking {
  slot: MentorshipSlot & {
    mentor: User;
  };
  mentee: User;
  review?: SessionReview | null;
}

export interface JobPostWithPoster extends JobPost {
  poster: User;
  applicationsCount?: number;
}

export interface ReferralApplicationWithDetails extends ReferralApplication {
  job: JobPost;
  applicant: User;
}

export interface UserProfileWithActivity extends User {
  mentorshipSlots?: MentorshipSlot[];
  bookingsAsMentee?: Booking[];
  jobPosts?: JobPost[];
  referralApplications?: ReferralApplication[];
}

export interface MessageWithSender extends Message {
  sender: Pick<User, 'id' | 'name' | 'avatar' | 'role'>;
  receiver: Pick<User, 'id' | 'name' | 'avatar' | 'role'>;
}

export interface ConversationSummary {
  otherUser: User;
  lastMessage: Message;
  unreadCount: number;
}

// 4. DATA TRANSFER OBJECTS (Mutation Inputs / API Payloads)
export interface CreateUserInput {
  email: string;
  name: string;
  role?: Role;
  avatar?: string;
  bio?: string;
  company?: string;
  title?: string;
  tags?: string[];
}

export interface UpdateUserProfileInput {
  name?: string;
  avatar?: string;
  bio?: string;
  company?: string;
  title?: string;
  tags?: string[];
}

export interface CreateMentorshipSlotInput {
  mentorId: string;
  startTime: Date | string;
  endTime: Date | string;
  topic: string;
}

export interface CreateBookingInput {
  slotId: string;
  menteeId: string;
  topic: string;
  agendaText: string;
}

export interface UpdateBookingStatusInput {
  status: BookingStatus;
  meetingUrl?: string;
}

export interface SendMessageInput {
  senderId: string;
  receiverId: string;
  content: string;
}

export interface CreateJobPostInput {
  posterId: string;
  title: string;
  company: string;
  location?: string;
  description: string;
  responsibilities?: string[];
  maxReferrals?: number;
  deadline: Date | string;
}

export interface CreateReferralApplicationInput {
  jobId: string;
  applicantId: string;
  coverNote: string;
  resumeUrl: string;
}

export interface CreateSessionReviewInput {
  bookingId: string;
  rating: number; // 1 to 5
  reviewText?: string;
}
