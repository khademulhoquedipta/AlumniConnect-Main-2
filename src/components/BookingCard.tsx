import React, { useState } from 'react';
import { Calendar, Video, MessageSquare, Star, CheckCircle } from 'lucide-react';
import { BookingWithDetails } from '../types/schema';
import { useAppStore } from '../store/useAppStore';

interface BookingCardProps {
  booking: BookingWithDetails;
  isCompact?: boolean;
}

export const BookingCard: React.FC<BookingCardProps> = ({ booking, isCompact = false }) => {
  const setScreen = useAppStore((state) => state.setScreen);
  const setActiveChatUserId = useAppStore((state) => state.setActiveChatUserId);
  const openFeedbackModal = useAppStore((state) => state.openFeedbackModal);
  const completeBooking = useAppStore((state) => state.completeBooking);

  const [isCompleting, setIsCompleting] = useState(false);

  const mentor = booking.slot?.mentor;
  const status = booking.status;

  const handleSendMessage = () => {
    if (mentor) {
      setActiveChatUserId(mentor.id);
      setScreen('chat');
    }
  };

  // Status pill style helper
  const getStatusBadge = () => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 tracking-wide uppercase">
            Confirmed
          </span>
        );
      case 'PENDING':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 uppercase">
            Pending
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 uppercase">
            Completed
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 uppercase">
            {status}
          </span>
        );
    }
  };

  // Compact layout for pending/past items in list
  if (isCompact) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between shadow-xs hover:shadow-xs transition">
        <div className="flex items-center gap-4">
          <img
            src={mentor?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80'}
            alt={mentor?.name || 'Mentor'}
            className="w-12 h-12 rounded-lg object-cover"
          />
          <div>
            <div className="flex items-center gap-2">
              <strong className="text-sm text-slate-900">{mentor?.name || 'Alumni Mentor'}</strong>
              {getStatusBadge()}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{booking.topic}</p>
            {status === 'PENDING' && (
              <p className="text-xs font-bold text-blue-600 mt-0.5">
                {new Date(booking.slot?.startTime || booking.createdAt).toLocaleDateString([], {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}{' '}
                •{' '}
                {new Date(booking.slot?.startTime || booking.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            )}
          </div>
        </div>

        <div>
          {status === 'COMPLETED' ? (
            booking.review ? (
              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full flex items-center gap-1 border border-amber-200">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> Rated (
                {booking.review.rating}/5)
              </span>
            ) : (
              <button
                onClick={() => openFeedbackModal(booking.id)}
                className="text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer shadow-2xs"
              >
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span>Rate this Session</span>
              </button>
            )
          ) : (
            <button
              onClick={handleSendMessage}
              className="text-slate-400 hover:text-slate-700 p-2 text-sm font-bold cursor-pointer"
              title="Message Mentor"
            >
              <MessageSquare className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // Full detailed card (e.g. for upcoming confirmed booking)
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div className="flex items-start gap-4">
          <img
            src={mentor?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100'}
            alt={mentor?.name || 'Mentor'}
            className="w-16 h-16 rounded-xl object-cover shadow-sm"
          />
          <div>
            <h2 className="font-bold text-lg text-slate-900">{mentor?.name || 'Alumni Mentor'}</h2>
            <p className="text-xs text-slate-500 mb-2">
              {mentor?.title || 'Senior Engineer'} {mentor?.company ? `at ${mentor.company}` : ''}
            </p>
            <div className="text-xs text-slate-700 space-y-1">
              <p className="flex items-center gap-1.5 font-medium">
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                {new Date(booking.slot?.startTime || booking.createdAt).toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}{' '}
                &nbsp;|&nbsp; ⏰{' '}
                {new Date(booking.slot?.startTime || booking.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                –{' '}
                {new Date(booking.slot?.endTime || booking.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                (GMT)
              </p>
              <p className="flex items-center gap-1.5 text-slate-600">
                <Video className="w-3.5 h-3.5 text-blue-600" />
                Zoom Meeting (Link Ready)
              </p>
            </div>
          </div>
        </div>

        <div className="self-start md:self-center">{getStatusBadge()}</div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 pt-4">
        <a
          href={booking.meetingUrl || 'https://zoom.us'}
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
        >
          <Video className="w-3.5 h-3.5" />
          Join Meeting
        </a>
        <button
          onClick={async () => {
            setIsCompleting(true);
            try {
              await completeBooking(booking.id);
            } finally {
              setIsCompleting(false);
            }
          }}
          disabled={isCompleting}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50 shadow-2xs"
        >
          <CheckCircle className="w-3.5 h-3.5" />
          {isCompleting ? 'Completing Session...' : 'Complete & Review'}
        </button>
        <button
          onClick={() => alert(`Reschedule request initiated with ${mentor?.name || 'mentor'}.`)}
          className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-[#1a365d] border border-blue-200 rounded-lg text-xs font-semibold transition cursor-pointer"
        >
          Reschedule
        </button>
        <button
          onClick={handleSendMessage}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Send a Message
        </button>
      </div>
    </div>
  );
};
