import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = useAppStore((state) => state.currentUser);
  const bookingsSummary = useAppStore((state) => state.bookingsSummary);
  const logout = useAppStore((state) => state.logout);

  const totalBookings = bookingsSummary.total;
  const currentPath = location.pathname;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Logo and Brand */}
        <div className="flex items-center gap-8">
          <div
            onClick={() => navigate('/')}
            className="font-serif-display font-extrabold text-2xl tracking-tight text-[#1a365d] hover:opacity-90 flex items-center gap-2 cursor-pointer transition-opacity"
          >
            <span>AlumniConnect</span>
            <span className="hidden sm:inline-block text-[10px] font-sans font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 tracking-normal uppercase">
              Career Portal
            </span>
          </div>

          {/* Nav Items */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              onClick={() => navigate('/')}
              className={`py-5 border-b-2 transition-colors cursor-pointer ${
                currentPath === '/'
                  ? 'border-[#1a365d] text-[#1a365d] font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Alumni Network
            </button>
            <button
              onClick={() => navigate('/bookings')}
              className={`py-5 border-b-2 transition-colors cursor-pointer ${
                currentPath === '/bookings'
                  ? 'border-[#1a365d] text-[#1a365d] font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              My Bookings
              {totalBookings > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 text-xs bg-slate-100 text-slate-600 rounded-full font-bold">
                  {totalBookings}
                </span>
              )}
            </button>
            <button
              onClick={() => navigate('/chat')}
              className={`py-5 border-b-2 transition-colors cursor-pointer ${
                currentPath === '/chat'
                  ? 'border-[#1a365d] text-[#1a365d] font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Messages
            </button>
            <button
              onClick={() => navigate('/jobs')}
              className={`py-5 border-b-2 transition-colors cursor-pointer ${
                currentPath === '/jobs'
                  ? 'border-[#1a365d] text-[#1a365d] font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Job Posts
            </button>
            <button
              onClick={() => navigate('/profile')}
              className={`py-5 border-b-2 transition-colors cursor-pointer ${
                currentPath === '/profile'
                  ? 'border-[#1a365d] text-[#1a365d] font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              Profile
            </button>
          </div>
        </div>

        {/* Right User Profile Chip & Logout */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/profile')}
            className={`flex items-center gap-3 pl-3 pr-3.5 py-1.5 rounded-full border border-slate-200 cursor-pointer transition-all ${
              currentPath === '/profile'
                ? 'bg-blue-50/90 border-blue-300 ring-2 ring-blue-100 shadow-2xs'
                : 'bg-slate-50 hover:bg-slate-100 hover:border-slate-300'
            }`}
            title="View & Edit your profile"
          >
            <div className="relative">
              <img
                src={
                  currentUser?.avatar ||
                  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=80'
                }
                alt={currentUser?.name || 'User'}
                className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-300"
              />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white absolute bottom-0 right-0"></span>
            </div>
            <div className="text-left text-xs leading-tight">
              <p className="font-bold text-slate-800">{currentUser?.name || 'Guest User'}</p>
              <p className="text-[10px] text-blue-600 font-medium capitalize">
                {(currentUser?.role || 'student').toLowerCase()}
              </p>
            </div>
          </button>

          {/* Sign Out Button */}
          <button
            onClick={handleLogout}
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-full transition cursor-pointer"
            title="Sign Out of AlumniConnect"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </nav>
  );
};
