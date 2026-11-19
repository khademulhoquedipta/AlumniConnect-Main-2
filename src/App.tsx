import React, { useEffect, useState } from 'react';
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
  Outlet,
} from 'react-router-dom';
import { Search, Check } from 'lucide-react';
import { useAppStore } from './store/useAppStore';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/Navbar';
import { BookingCard } from './components/BookingCard';
import { JobCard } from './components/JobCard';
import { ChatWindow } from './components/ChatWindow';
import { ModalContainer } from './components/ModalContainer';
import { AlumniNetworkView } from './components/AlumniNetworkView';
import { ArchitectWorkbenchView } from './components/ArchitectWorkbenchView';
import { UserProfile } from './components/UserProfile';

// 1. Bookings View Component
const BookingsView: React.FC = () => {
  const navigate = useNavigate();
  const bookingsSummary = useAppStore((state) => state.bookingsSummary);
  const [bookingTab, setBookingTab] = useState<'upcoming' | 'pending' | 'past'>('upcoming');

  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <p className="text-xs uppercase tracking-wider font-bold text-blue-600 mb-1">
          MANAGEMENT
        </p>
        <h1 className="font-serif-display text-3xl font-bold text-slate-900 mb-2">
          Mentorship Bookings
        </h1>
        <p className="text-sm text-slate-500">
          Go to{' '}
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:underline font-semibold cursor-pointer"
          >
            Alumni Network
          </button>{' '}
          to book a new session.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-6 border-b border-slate-200 text-sm font-medium">
        <button
          onClick={() => setBookingTab('upcoming')}
          className={`pb-3 border-b-2 transition cursor-pointer ${
            bookingTab === 'upcoming'
              ? 'border-[#1a365d] text-[#1a365d] font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Upcoming ({bookingsSummary.upcoming.length})
        </button>
        <button
          onClick={() => setBookingTab('pending')}
          className={`pb-3 border-b-2 transition cursor-pointer ${
            bookingTab === 'pending'
              ? 'border-[#1a365d] text-[#1a365d] font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Pending ({bookingsSummary.pending.length})
        </button>
        <button
          onClick={() => setBookingTab('past')}
          className={`pb-3 border-b-2 transition cursor-pointer ${
            bookingTab === 'past'
              ? 'border-[#1a365d] text-[#1a365d] font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Past ({bookingsSummary.past.length})
        </button>
      </div>

      {/* Bookings Lists */}
      {bookingTab === 'upcoming' && (
        <div className="space-y-4">
          {bookingsSummary.upcoming.length > 0 ? (
            bookingsSummary.upcoming.map((b) => <BookingCard key={b.id} booking={b} />)
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
              No upcoming sessions scheduled.{' '}
              <button
                onClick={() => navigate('/')}
                className="text-blue-600 font-bold hover:underline cursor-pointer"
              >
                Book a session now
              </button>
            </div>
          )}
        </div>
      )}

      {bookingTab === 'pending' && (
        <div className="space-y-4">
          {bookingsSummary.pending.length > 0 ? (
            bookingsSummary.pending.map((b) => (
              <BookingCard key={b.id} booking={b} isCompact />
            ))
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
              No pending session requests.
            </div>
          )}
        </div>
      )}

      {bookingTab === 'past' && (
        <div className="space-y-4">
          {bookingsSummary.past.length > 0 ? (
            bookingsSummary.past.map((b) => (
              <BookingCard key={b.id} booking={b} isCompact />
            ))
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
              No completed sessions yet.
            </div>
          )}
        </div>
      )}

      {/* Bottom helper section */}
      {bookingTab === 'upcoming' && bookingsSummary.pending.length > 0 && (
        <div className="pt-4">
          <h3 className="text-base font-bold text-slate-800 mb-3">Later this week</h3>
          <div className="space-y-3">
            {bookingsSummary.pending.map((b) => (
              <BookingCard key={b.id} booking={b} isCompact />
            ))}
            {bookingsSummary.past.map((b) => (
              <BookingCard key={b.id} booking={b} isCompact />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// 2. Jobs View Component
const JobsView: React.FC = () => {
  const navigate = useNavigate();
  const jobs = useAppStore((state) => state.jobs);
  const jobSearchQuery = useAppStore((state) => state.jobSearchQuery);
  const setJobSearchQuery = useAppStore((state) => state.setJobSearchQuery);
  const selectedJob = useAppStore((state) => state.selectedJobForModal);
  const currentScreen = useAppStore((state) => state.currentScreen);
  const setScreen = useAppStore((state) => state.setScreen);

  // Filtered jobs
  const filteredJobs = jobs.filter((j) => {
    const q = jobSearchQuery.toLowerCase();
    return (
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.description.toLowerCase().includes(q)
    );
  });

  // Render Referral Application Success Screen if active
  if (currentScreen === 'job-success') {
    return (
      <div className="max-w-md mx-auto text-center py-16 animate-fadeIn">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xs">
          <Check className="w-10 h-10 stroke-[3]" />
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-slate-900 mb-3">
          Application Sent!
        </h1>
        <p className="text-slate-500 text-sm mb-8 leading-relaxed">
          Your referral application for <b>{selectedJob?.title || 'the position'}</b> has been recorded in the database and sent to the alumni endorser.
        </p>
        <div className="space-y-3">
          <button
            onClick={() => setScreen('jobs')}
            className="w-full py-3.5 px-6 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-xl font-semibold text-sm transition shadow-sm cursor-pointer"
          >
            Back to Jobs Feed
          </button>
          <button
            onClick={() => {
              setScreen('bookings');
              navigate('/bookings');
            }}
            className="w-full py-2.5 text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
          >
            View Your Active Mentorship Bookings →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-3xl font-bold text-slate-900">
            Alumni Job Opportunities
          </h1>
          <p className="text-sm text-slate-500">
            Positions posted by alumni ready to refer you to top tech companies
          </p>
        </div>

        <div className="text-right text-xs">
          <strong className="text-slate-800">{jobs.length} open positions</strong>
          <p className="text-slate-400">Sorted by: Newest first</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="max-w-md">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={jobSearchQuery}
            onChange={(e) => setJobSearchQuery(e.target.value)}
            placeholder="Search roles, companies, or keywords..."
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#1a365d] shadow-2xs"
          />
        </div>
      </div>

      {/* Job Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredJobs.length > 0 ? (
          filteredJobs.map((job) => <JobCard key={job.id} job={job} />)
        ) : (
          <div className="col-span-full bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-500 text-sm">
            No job opportunities match your search. Try adjusting the query.
          </div>
        )}
      </div>
    </div>
  );
};

// 3. Protected Layout Component (Navbar + Routed Content + Modals + Footer)
const ProtectedLayout: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#1e293b] flex flex-col font-sans">
      {/*  */}
      <Navbar />

      {/*  */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>

      {/*  */}
      <ModalContainer />

      {/*  */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-serif-display font-bold text-slate-800">AlumniConnect</span>
            <span>• Alumni Mentorship &amp; Career Network</span>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <button
              onClick={() => navigate('/')}
              className="hover:text-slate-800 transition cursor-pointer"
            >
              Mentors
            </button>
            <button
              onClick={() => navigate('/jobs')}
              className="hover:text-slate-800 transition cursor-pointer"
            >
              Referrals &amp; Jobs
            </button>
            <button
              onClick={() => navigate('/workbench')}
              className="text-slate-400 hover:text-indigo-600 font-mono text-[11px] transition cursor-pointer flex items-center gap-1"
              title="Inspect Prisma Schema & System Architecture"
            >
              <span>Developer Spec (Prisma &amp; Architecture)</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

// 4. Main App Root with React Router Routes
export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const initAuth = useAppStore((state) => state.initAuth);
  const setNavigateHandler = useAppStore((state) => state.setNavigateHandler);

  // Initialize Auth on App Launch
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Connect Zustand navigation handler to React Router DOM navigate
  useEffect(() => {
    setNavigateHandler(navigate);
  }, [navigate, setNavigateHandler]);

  return (
    <Routes>
      {/* Public Authentication Pages */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected Main Application Layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <ProtectedLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AlumniNetworkView />} />
        <Route path="bookings" element={<BookingsView />} />
        <Route path="jobs" element={<JobsView />} />
        <Route path="chat" element={<ChatWindow />} />
        <Route path="profile" element={<UserProfile />} />
        <Route path="workbench" element={<ArchitectWorkbenchView />} />
      </Route>

      {/* Wildcard Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
