import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';
import {
  User,
  Role,
  MentorshipSlot,
  BookingWithDetails,
  JobPost,
  Message,
  SessionReview,
} from '../types/schema';

export type ScreenType =
  | 'alumni-network'
  | 'agenda-screen'
  | 'confirm-screen'
  | 'booking-success'
  | 'bookings'
  | 'chat'
  | 'jobs'
  | 'job-success'
  | 'profile'
  | 'architect-workbench';

export type ModalType = 'jobDetail' | 'referral' | 'feedback' | null;

// Route mapping for screen-to-route transitions
const screenToPath: Record<ScreenType, string> = {
  'alumni-network': '/',
  'agenda-screen': '/',
  'confirm-screen': '/',
  'booking-success': '/',
  'bookings': '/bookings',
  'chat': '/chat',
  'jobs': '/jobs',
  'job-success': '/jobs',
  'profile': '/profile',
  'architect-workbench': '/workbench',
};

// Storage token keys
const ACCESS_TOKEN_KEY = 'ac_access_token';
const REFRESH_TOKEN_KEY = 'ac_refresh_token';

/**
 * Safely parses JSON-stringified user tags into string[]
 */
export function parseUserTags(user: any): User {
  if (!user) return user;
  let tags = user.tags;
  if (typeof tags === 'string') {
    try {
      tags = JSON.parse(tags);
    } catch {
      tags = [];
    }
  }
  if (!Array.isArray(tags)) {
    tags = [];
  }
  return {
    ...user,
    tags,
  };
}

// Default mentorship mentors for display in network view
const DEFAULT_ALUMNI_MENTORS: User[] = [
  {
    id: 'u-asif-mentor',
    email: 'asif.ahmed@techflow.io',
    name: 'Asif Ahmed',
    role: 'ALUMNI',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    bio: 'Senior Engineering Manager & Product Lead @ Google. CSE Alum. Passionate about helping new graduates navigate big tech, system design, and engineering leadership.',
    company: 'Google & TechFlow Alumni',
    title: 'Senior Engineering Manager',
    tags: ['TECH LEADERSHIP', 'PRODUCT STRATEGY', 'SYSTEM DESIGN', 'MENTORSHIP'],
    createdAt: new Date('2022-01-10T08:00:00Z'),
    updatedAt: new Date('2023-10-18T11:00:00Z'),
  },
  {
    id: 'u-atik-mentor',
    email: 'atik.rahman@vanguard.cap',
    name: 'Atikur Rahman',
    role: 'ALUMNI',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    bio: 'Principal Systems Architect & Angel Investor @ Vanguard. Ex-Founding Engineer. Focus on high-throughput backend topologies, caching layers, and startup funding.',
    company: 'Vanguard Capital',
    title: 'Principal Architect & Investor',
    tags: ['SYSTEM DESIGN', 'INVESTMENT', 'STARTUPS', 'CLOUD INFRA'],
    createdAt: new Date('2022-03-12T10:00:00Z'),
    updatedAt: new Date('2023-10-15T16:00:00Z'),
  },
  {
    id: 'u-ridoy-mentor',
    email: 'ridoy.khan@deepresearch.org',
    name: 'Dr. Ridoy Khan',
    role: 'ALUMNI',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bio: 'Senior Research Scientist @ DeepMind. Alum & Visiting Lecturer. Researching distributed consensus algorithms and large language model inference optimization.',
    company: 'DeepMind Technologies',
    title: 'Senior Research Scientist',
    tags: ['DISTRIBUTED SYSTEMS', 'AI RESEARCH', 'ALGORITHMS'],
    createdAt: new Date('2022-05-20T09:00:00Z'),
    updatedAt: new Date('2023-10-12T14:00:00Z'),
  },
];

const DEFAULT_MENTORSHIP_SLOTS: MentorshipSlot[] = [
  {
    id: 'slot-1',
    mentorId: 'u-asif-mentor',
    startTime: new Date('2026-11-15T14:00:00Z'),
    endTime: new Date('2026-11-15T14:45:00Z'),
    status: 'AVAILABLE',
    topic: 'Tech Career & Growth Advice',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'slot-2',
    mentorId: 'u-asif-mentor',
    startTime: new Date('2026-11-16T15:00:00Z'),
    endTime: new Date('2026-11-16T15:45:00Z'),
    status: 'AVAILABLE',
    topic: 'System Design Mock Interview',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'slot-3',
    mentorId: 'u-asif-mentor',
    startTime: new Date('2026-11-18T16:30:00Z'),
    endTime: new Date('2026-11-18T17:15:00Z'),
    status: 'AVAILABLE',
    topic: 'Transitioning to Product Engineering',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'slot-4',
    mentorId: 'u-asif-mentor',
    startTime: new Date('2026-11-20T11:00:00Z'),
    endTime: new Date('2026-11-20T11:45:00Z'),
    status: 'AVAILABLE',
    topic: 'Resume & Portfolio Review',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

interface AppState {
  // Authentication State
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthLoading: boolean;
  authError: string | null;

  // Authentication Actions
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string, role: Role) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshAuth: () => Promise<boolean>;
  initAuth: () => Promise<void>;
  clearAuthError: () => void;

  // Screen Navigation & Router Sync
  currentScreen: ScreenType;
  setScreen: (screen: ScreenType) => void;
  navigateHandler: ((path: string) => void) | null;
  setNavigateHandler: (fn: (path: string) => void) => void;

  // Active User session & Profile Actions
  currentUser: User | null;
  users: User[];
  isUpdatingProfile: boolean;
  fetchUserProfile: () => Promise<void>;
  updateUserProfile: (data: {
    bio?: string;
    title?: string;
    company?: string;
    tags?: string[];
    avatar?: string;
    name?: string;
  }) => Promise<boolean>;

  // Mentorship Slots & Booking Flow State
  slots: MentorshipSlot[];
  selectedSlotId: string;
  setSelectedSlotId: (slotId: string) => void;
  agendaTopic: string;
  setAgendaTopic: (topic: string) => void;
  agendaText: string;
  setAgendaText: (text: string) => void;

  // Bookings Store (Categorized)
  bookingsSummary: {
    total: number;
    upcoming: BookingWithDetails[];
    pending: BookingWithDetails[];
    past: BookingWithDetails[];
  };
  isLoadingBookings: boolean;
  fetchBookings: () => Promise<void>;
  createBooking: () => Promise<boolean>;
  completeBooking: (bookingId: string) => Promise<boolean>;

  // Jobs & Referral Store
  jobs: JobPost[];
  jobSearchQuery: string;
  setJobSearchQuery: (q: string) => void;
  isLoadingJobs: boolean;
  fetchJobs: (search?: string) => Promise<void>;
  submitReferral: (coverNote: string) => Promise<boolean>;

  // Messaging & Real-Time Socket.io State
  messages: Message[];
  activeChatUserId: string;
  setActiveChatUserId: (userId: string) => void;
  isPeerTyping: boolean;
  socket: Socket | null;
  initSocket: () => void;
  sendSocketMessage: (content: string) => void;
  emitTyping: (isTyping: boolean) => void;

  // Modals & Active Context
  activeModal: ModalType;
  selectedJobForModal: JobPost | null;
  selectedBookingForReview: string | null;
  openJobDetail: (job: JobPost) => void;
  openReferralModal: (job: JobPost) => void;
  openFeedbackModal: (bookingId: string) => void;
  closeModals: () => void;
  submitReview: (rating: number, reviewText: string) => Promise<boolean>;
}

export const useAppStore = create<AppState>((set, get) => {
  // Helper to construct authorization headers
  const getAuthHeaders = (): Record<string, string> => {
    const token = get().accessToken || (typeof window !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  return {
    // ──────────────── 1. Auth State ────────────────
    isAuthenticated: false,
    accessToken: typeof window !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null,
    refreshToken: typeof window !== 'undefined' ? localStorage.getItem(REFRESH_TOKEN_KEY) : null,
    isAuthLoading: true,
    authError: null,

    clearAuthError: () => set({ authError: null }),

    // ──────────────── 2. Auth Actions ────────────────
    login: async (email: string, password: string) => {
      set({ authError: null });
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const json = await res.json();

        if (json.success && json.data) {
          const { user: rawUser, accessToken, refreshToken } = json.data;
          const user = parseUserTags(rawUser);

          if (typeof window !== 'undefined') {
            localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
            if (refreshToken) {
              localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
            }
          }

          set((state) => ({
            isAuthenticated: true,
            accessToken,
            refreshToken: refreshToken || state.refreshToken,
            currentUser: user,
            authError: null,
            users: state.users.some((u) => u.id === user.id)
              ? state.users.map((u) => (u.id === user.id ? user : u))
              : [user, ...state.users],
          }));

          // Initialize real-time socket with valid JWT token
          get().initSocket();

          // Fetch user data
          get().fetchBookings();
          get().fetchJobs();

          return { success: true };
        } else {
          const errorMsg = json.message || json.error || 'Invalid email or password.';
          set({ authError: errorMsg });
          return { success: false, error: errorMsg };
        }
      } catch (err: any) {
        const errorMsg = err.message || 'Unable to connect to authentication service.';
        set({ authError: errorMsg });
        return { success: false, error: errorMsg };
      }
    },

    register: async (email: string, password: string, name: string, role: Role) => {
      set({ authError: null });
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, name, role }),
        });

        const json = await res.json();

        if (json.success && json.data) {
          const { user: rawUser, accessToken, refreshToken } = json.data;
          const user = parseUserTags(rawUser);

          if (typeof window !== 'undefined') {
            localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
            if (refreshToken) {
              localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
            }
          }

          set((state) => ({
            isAuthenticated: true,
            accessToken,
            refreshToken: refreshToken || state.refreshToken,
            currentUser: user,
            authError: null,
            users: state.users.some((u) => u.id === user.id)
              ? state.users.map((u) => (u.id === user.id ? user : u))
              : [user, ...state.users],
          }));

          // Initialize real-time socket
          get().initSocket();

          // Fetch user data
          get().fetchBookings();
          get().fetchJobs();

          return { success: true };
        } else {
          const errorMsg = json.message || json.error || 'Failed to create account.';
          set({ authError: errorMsg });
          return { success: false, error: errorMsg };
        }
      } catch (err: any) {
        const errorMsg = err.message || 'Network error during registration.';
        set({ authError: errorMsg });
        return { success: false, error: errorMsg };
      }
    },

    logout: () => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
      }

      // Disconnect socket cleanly
      const currentSocket = get().socket;
      if (currentSocket) {
        currentSocket.disconnect();
      }

      set({
        isAuthenticated: false,
        accessToken: null,
        refreshToken: null,
        currentUser: null,
        socket: null,
        bookingsSummary: {
          total: 0,
          upcoming: [],
          pending: [],
          past: [],
        },
        authError: null,
      });

      // Redirect to login if navigator exists
      const navigate = get().navigateHandler;
      if (navigate) {
        navigate('/login');
      }
    },

    refreshAuth: async () => {
      const storedRefreshToken =
        get().refreshToken ||
        (typeof window !== 'undefined' ? localStorage.getItem(REFRESH_TOKEN_KEY) : null);

      if (!storedRefreshToken) {
        get().logout();
        return false;
      }

      try {
        const res = await fetch('/api/auth/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: storedRefreshToken }),
        });

        const json = await res.json();

        if (json.success && json.data) {
          const { accessToken, refreshToken: newRefreshToken } = json.data;

          if (typeof window !== 'undefined') {
            localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
            if (newRefreshToken) {
              localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
            }
          }

          set({
            accessToken,
            refreshToken: newRefreshToken || storedRefreshToken,
            isAuthenticated: true,
          });

          return true;
        } else {
          get().logout();
          return false;
        }
      } catch (err) {
        console.warn('[refreshAuth Error]:', err);
        get().logout();
        return false;
      }
    },

    initAuth: async () => {
      set({ isAuthLoading: true });
      const storedToken =
        get().accessToken ||
        (typeof window !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null);

      if (!storedToken) {
        set({
          isAuthLoading: false,
          isAuthenticated: false,
          currentUser: null,
        });
        return;
      }

      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${storedToken}`,
          },
        });

        const json = await res.json();

        if (json.success && (json.data || json.user)) {
          const rawUser = json.data || json.user;
          const user = parseUserTags(rawUser);

          set((state) => ({
            isAuthenticated: true,
            accessToken: storedToken,
            currentUser: user,
            isAuthLoading: false,
            users: state.users.some((u) => u.id === user.id)
              ? state.users.map((u) => (u.id === user.id ? user : u))
              : [user, ...state.users],
          }));

          // Fetch user data & socket connection
          get().initSocket();
          get().fetchBookings();
          get().fetchJobs();
          return;
        }

        // Token expired or invalid: attempt refresh
        if (res.status === 401) {
          const refreshed = await get().refreshAuth();
          if (refreshed) {
            const newToken = get().accessToken;
            const retryRes = await fetch('/api/auth/me', {
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${newToken}`,
              },
            });
            const retryJson = await retryRes.json();
            if (retryJson.success && (retryJson.data || retryJson.user)) {
              const rawUser = retryJson.data || retryJson.user;
              const user = parseUserTags(rawUser);
              set((state) => ({
                isAuthenticated: true,
                currentUser: user,
                isAuthLoading: false,
                users: state.users.some((u) => u.id === user.id)
                  ? state.users.map((u) => (u.id === user.id ? user : u))
                  : [user, ...state.users],
              }));
              get().initSocket();
              get().fetchBookings();
              get().fetchJobs();
              return;
            }
          }
        }

        // If validation fails, logout
        get().logout();
      } catch (err) {
        console.warn('[initAuth Error]:', err);
        // On connection failure, keep tokens intact but stop loading
        set({ isAuthLoading: false });
      } finally {
        set({ isAuthLoading: false });
      }
    },

    // ──────────────── 3. Screen & Navigation State ────────────────
    currentScreen: 'alumni-network',
    setScreen: (screen) => {
      set({ currentScreen: screen });
      const navigate = get().navigateHandler;
      if (navigate) {
        const targetPath = screenToPath[screen];
        if (targetPath) {
          navigate(targetPath);
        }
      }
    },
    navigateHandler: null,
    setNavigateHandler: (fn) => set({ navigateHandler: fn }),

    // ──────────────── 4. User Session & Profile ────────────────
    currentUser: null,
    users: DEFAULT_ALUMNI_MENTORS,
    isUpdatingProfile: false,

    fetchUserProfile: async () => {
      try {
        const res = await fetch('/api/users/profile', {
          headers: getAuthHeaders(),
        });
        const json = await res.json();
        if (json.success && json.data) {
          const updatedUser = parseUserTags(json.data);
          set({ currentUser: updatedUser });
        }
      } catch (err) {
        console.warn('Error fetching user profile:', err);
      }
    },

    updateUserProfile: async (data) => {
      set({ isUpdatingProfile: true });
      try {
        const res = await fetch('/api/users/profile', {
          method: 'PATCH',
          headers: getAuthHeaders(),
          body: JSON.stringify(data),
        });
        const json = await res.json();

        if (json.success && json.data) {
          const updatedUser = parseUserTags(json.data);
          set((state) => ({
            currentUser: updatedUser,
            users: state.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
          }));
          return true;
        } else {
          alert(`Profile Update Error: ${json.message || json.error}`);
          return false;
        }
      } catch (err: any) {
        console.error('Error updating user profile:', err);
        alert('Network error updating user profile.');
        return false;
      } finally {
        set({ isUpdatingProfile: false });
      }
    },

    // ──────────────── 5. Slots & Booking State ────────────────
    slots: DEFAULT_MENTORSHIP_SLOTS,
    selectedSlotId: 'slot-1',
    setSelectedSlotId: (slotId) => {
      const slot = get().slots.find((s) => s.id === slotId);
      set({
        selectedSlotId: slotId,
        agendaTopic: slot?.topic || 'Tech Career & Growth Advice',
      });
    },
    agendaTopic: 'Tech Career & Growth Advice',
    setAgendaTopic: (topic) => set({ agendaTopic: topic }),
    agendaText:
      "I'd love to discuss my transition from UI design to Product thinking and clarify how to structure a backend-ready product portfolio.",
    setAgendaText: (text) => set({ agendaText: text }),

    // ──────────────── 6. Bookings Store ────────────────
    bookingsSummary: {
      total: 0,
      upcoming: [],
      pending: [],
      past: [],
    },
    isLoadingBookings: false,

    fetchBookings: async () => {
      set({ isLoadingBookings: true });
      try {
        const res = await fetch('/api/bookings/user', {
          headers: getAuthHeaders(),
        });
        const json = await res.json();
        if (json.success && json.data) {
          const upcoming = json.data.upcoming || [];
          const pending = json.data.pending || [];
          const past = json.data.past || [];
          const total =
            json.data.summary?.total ?? (upcoming.length + pending.length + past.length);

          set({
            bookingsSummary: {
              total,
              upcoming,
              pending,
              past,
            },
          });
        }
      } catch (err) {
        console.warn('API error fetching bookings:', err);
      } finally {
        set({ isLoadingBookings: false });
      }
    },

    createBooking: async () => {
      const { selectedSlotId, agendaTopic, agendaText } = get();
      try {
        const res = await fetch('/api/bookings/create', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            slotId: selectedSlotId,
            topic: agendaTopic,
            agendaText,
          }),
        });
        const json = await res.json();

        if (json.success) {
          set((state) => ({
            slots: state.slots.map((s) =>
              s.id === selectedSlotId ? { ...s, status: 'BOOKED' } : s
            ),
            currentScreen: 'booking-success',
          }));
          await get().fetchBookings();
          return true;
        } else {
          alert(`Booking Error: ${json.message || json.error}`);
          return false;
        }
      } catch (err: any) {
        console.error('Error creating booking:', err);
        alert('Network error while booking session. Please try again.');
        return false;
      }
    },

    completeBooking: async (bookingId: string) => {
      try {
        const res = await fetch(`/api/bookings/${bookingId}/complete`, {
          method: 'PATCH',
          headers: getAuthHeaders(),
        });
        const json = await res.json();

        if (json.success) {
          await get().fetchBookings();
          get().openFeedbackModal(bookingId);
          return true;
        } else {
          alert(`Complete Session Error: ${json.message || json.error}`);
          return false;
        }
      } catch (err: any) {
        console.error('Error completing booking:', err);
        alert('Network error completing booking.');
        return false;
      }
    },

    // ──────────────── 7. Jobs & Referral Store ────────────────
    jobs: [],
    jobSearchQuery: '',
    setJobSearchQuery: (q) => {
      set({ jobSearchQuery: q });
      get().fetchJobs(q);
    },
    isLoadingJobs: false,

    fetchJobs: async (search?: string) => {
      set({ isLoadingJobs: true });
      try {
        const query = search ? `?search=${encodeURIComponent(search)}` : '';
        const res = await fetch(`/api/jobs${query}`, {
          headers: getAuthHeaders(),
        });
        const json = await res.json();
        if (json.success && json.data) {
          const rawJobs = json.data.jobs || [];
          const parsedJobs = rawJobs.map((j: any) => ({
            ...j,
            responsibilities:
              typeof j.responsibilities === 'string'
                ? (() => {
                    try {
                      return JSON.parse(j.responsibilities);
                    } catch {
                      return [];
                    }
                  })()
                : Array.isArray(j.responsibilities)
                ? j.responsibilities
                : [],
          }));
          set({ jobs: parsedJobs });
        }
      } catch (err) {
        console.warn('API error fetching jobs:', err);
      } finally {
        set({ isLoadingJobs: false });
      }
    },

    submitReferral: async (coverNote: string) => {
      const { selectedJobForModal } = get();
      if (!selectedJobForModal) return false;

      try {
        const res = await fetch('/api/jobs/referral', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            jobId: selectedJobForModal.id,
            coverNote,
            resumeUrl: 'https://alumniconnect.storage/resumes/Candidate_CV.pdf',
          }),
        });
        const json = await res.json();

        if (json.success) {
          set((state) => ({
            jobs: state.jobs.map((j) =>
              j.id === selectedJobForModal.id
                ? { ...j, remainingReferrals: Math.max(0, j.remainingReferrals - 1) }
                : j
            ),
            activeModal: null,
            currentScreen: 'job-success',
          }));
          return true;
        } else {
          alert(`Referral Error: ${json.message || json.error}`);
          return false;
        }
      } catch (err) {
        console.error('Error submitting referral:', err);
        alert('Network error submitting referral.');
        return false;
      }
    },

    // ──────────────── 8. Messaging & Socket.io State ────────────────
    messages: [],
    activeChatUserId: 'u-asif-mentor',
    setActiveChatUserId: (userId) => set({ activeChatUserId: userId }),
    isPeerTyping: false,
    socket: null,

    initSocket: () => {
      const token = get().accessToken || (typeof window !== 'undefined' ? localStorage.getItem(ACCESS_TOKEN_KEY) : null);
      if (!token) return;

      // Avoid duplicate connection if already connected with this token
      if (get().socket?.connected) return;

      // If existing socket is active, disconnect first
      if (get().socket) {
        get().socket?.disconnect();
      }

      try {
        const socket = io(typeof window !== 'undefined' ? window.location.origin : '', {
          auth: {
            token,
          },
          transports: ['websocket', 'polling'],
        });

        socket.on('connect', () => {
          console.log('[Socket.io Client Connected]:', socket.id);
        });

        socket.on('receive_message', (msg: Message) => {
          set((state) => ({
            messages: [...state.messages, msg],
          }));
        });

        socket.on('user_typing', ({ senderId, isTyping }: { senderId: string; isTyping: boolean }) => {
          if (senderId === get().activeChatUserId) {
            set({ isPeerTyping: isTyping });
          }
        });

        socket.on('message_status_update', ({ messageId, status }: any) => {
          console.log('[Socket Message Status Update]:', messageId, status);
        });

        socket.on('disconnect', () => {
          console.log('[Socket.io Client Disconnected]');
        });

        set({ socket });
      } catch (err) {
        console.warn('Socket connection error:', err);
      }
    },

    sendSocketMessage: (content: string) => {
      if (!content.trim()) return;
      const { socket, currentUser, activeChatUserId } = get();
      if (!currentUser) return;

      const newMsg: Message = {
        id: `msg-${Date.now()}`,
        senderId: currentUser.id,
        receiverId: activeChatUserId,
        content: content.trim(),
        isRead: false,
        createdAt: new Date(),
      };

      // Optimistic UI update
      set((state) => ({
        messages: [...state.messages, newMsg],
      }));

      if (socket && socket.connected) {
        socket.emit('send_message', {
          receiverId: activeChatUserId,
          content: content.trim(),
        });
      }
    },

    emitTyping: (isTyping: boolean) => {
      const { socket, activeChatUserId } = get();
      if (!socket || !socket.connected) return;

      if (isTyping) {
        socket.emit('typing_start', { receiverId: activeChatUserId });
      } else {
        socket.emit('typing_stop', { receiverId: activeChatUserId });
      }
    },

    // ──────────────── 9. Modals State ────────────────
    activeModal: null,
    selectedJobForModal: null,
    selectedBookingForReview: null,
    openJobDetail: (job) => set({ activeModal: 'jobDetail', selectedJobForModal: job }),
    openReferralModal: (job) => set({ activeModal: 'referral', selectedJobForModal: job }),
    openFeedbackModal: (bookingId) =>
      set({ activeModal: 'feedback', selectedBookingForReview: bookingId }),
    closeModals: () =>
      set({
        activeModal: null,
        selectedJobForModal: null,
        selectedBookingForReview: null,
      }),

    submitReview: async (rating: number, reviewText: string) => {
      const { selectedBookingForReview } = get();
      if (!selectedBookingForReview) return false;

      try {
        const res = await fetch('/api/reviews', {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            bookingId: selectedBookingForReview,
            rating,
            reviewText,
          }),
        });
        const json = await res.json();

        if (json.success) {
          set({ activeModal: null, selectedBookingForReview: null });
          await get().fetchBookings();
          return true;
        } else {
          alert(`Review Error: ${json.message || json.error}`);
          return false;
        }
      } catch (err) {
        console.error('Error submitting review:', err);
        alert('Network error submitting review.');
        return false;
      }
    },
  };
});
