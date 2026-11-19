import React, { useState, useEffect } from 'react';
import { Star, X, Check, AlertCircle, Sparkles, MessageSquare } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { BookingWithDetails } from '../types/schema';

interface SessionFeedbackModalProps {
  bookingId?: string | null;
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: (data: any) => void;
}

const RATING_DESCRIPTIONS: Record<number, string> = {
  1: 'Poor — Needs significant improvement',
  2: 'Fair — Met basic expectations',
  3: 'Good — Helpful technical advice',
  4: 'Great — Very insightful and actionable guidance',
  5: 'Outstanding — Exceptional mentorship experience!',
};

export const SessionFeedbackModal: React.FC<SessionFeedbackModalProps> = ({
  bookingId: propBookingId,
  isOpen: propIsOpen,
  onClose: propOnClose,
  onSuccess: propOnSuccess,
}) => {
  const activeModal = useAppStore((state) => state.activeModal);
  const selectedBookingForReview = useAppStore((state) => state.selectedBookingForReview);
  const closeStoreModals = useAppStore((state) => state.closeModals);
  const bookingsSummary = useAppStore((state) => state.bookingsSummary);
  const currentUser = useAppStore((state) => state.currentUser);
  const fetchBookings = useAppStore((state) => state.fetchBookings);

  // Determine active state from either props or global store
  const isOpen = propIsOpen !== undefined ? propIsOpen : activeModal === 'feedback';
  const effectiveBookingId = propBookingId || selectedBookingForReview;

  // Local Form State
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    rating: number;
    mentorStats?: { averageRating: number; totalReviews: number };
  } | null>(null);

  // Find booking details
  const allBookings: BookingWithDetails[] = [
    ...bookingsSummary.upcoming,
    ...bookingsSummary.pending,
    ...bookingsSummary.past,
  ];

  const currentBooking = allBookings.find((b) => b.id === effectiveBookingId);
  const mentor = currentBooking?.slot?.mentor;

  // Reset state when opened
  useEffect(() => {
    if (isOpen) {
      setRating(5);
      setHoverRating(null);
      setReviewText('');
      setErrorMessage(null);
      setSuccessData(null);
    }
  }, [isOpen, effectiveBookingId]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (propOnClose) {
      propOnClose();
    } else {
      closeStoreModals();
    }
  };

  const activeDisplayRating = hoverRating || rating;

  // Submit Review to POST /api/reviews
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!effectiveBookingId) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-dev-user': JSON.stringify(currentUser),
        },
        body: JSON.stringify({
          bookingId: effectiveBookingId,
          rating,
          reviewText: reviewText.trim() || undefined,
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || json.error || 'Failed to submit feedback.');
      }

      setSuccessData({
        rating,
        mentorStats: json.data?.mentorStats,
      });

      // Refresh bookings so the card updates immediately
      fetchBookings();

      if (propOnSuccess) {
        propOnSuccess(json.data);
      }

      // Auto close after brief celebration
      setTimeout(() => {
        handleClose();
      }, 2200);
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn"
    >
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 relative shadow-2xl overflow-hidden border border-slate-100">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full cursor-pointer transition"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Success View */}
        {successData ? (
          <div className="text-center py-6 animate-fadeIn space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-xs">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>

            <h3 className="font-serif-display text-2xl font-bold text-slate-900">
              Thank You for Your Feedback!
            </h3>

            <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
              Your {successData.rating}-star review has been recorded and attributed to{' '}
              <span className="font-semibold text-slate-800">{mentor?.name || 'your mentor'}</span>.
            </p>

            {successData.mentorStats && (
              <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-xs text-blue-900 font-mono">
                Mentor Rating: ★ {successData.mentorStats.averageRating} / 5 ({successData.mentorStats.totalReviews} reviews)
              </div>
            )}
          </div>
        ) : (
          /* Form View */
          <div>
            {/* Modal Title */}
            <div className="text-center mb-5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Post-Session Feedback</span>
              </span>
              <h2 className="font-serif-display text-2xl font-bold text-slate-900">
                How was your session?
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Your rating and review help fellow alumni and students connect with top mentors.
              </p>
            </div>

            {/* Mentor Information Card */}
            <div className="bg-slate-50 p-3.5 rounded-2xl flex items-center gap-3.5 text-left mb-5 border border-slate-100 shadow-2xs">
              <img
                src={mentor?.avatar || 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100'}
                alt={mentor?.name || 'Mentor'}
                className="w-12 h-12 rounded-xl object-cover ring-1 ring-slate-200"
              />
              <div className="min-w-0 flex-1">
                <strong className="text-xs text-slate-900 block truncate">
                  {mentor?.name || 'Asif Ahmed'}
                </strong>
                <p className="text-[11px] text-slate-500 truncate">
                  {mentor?.title || 'Senior Engineering Manager'} {mentor?.company ? `• ${mentor.company}` : ''}
                </p>
                {currentBooking?.topic && (
                  <p className="text-[10px] text-blue-700 font-medium truncate mt-0.5">
                    Topic: {currentBooking.topic}
                  </p>
                )}
              </div>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Interactive 5-Star Rating Selector */}
            <div className="text-center mb-4">
              <div className="flex justify-center items-center gap-2 mb-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= activeDisplayRating;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      className="p-1 text-3xl focus:outline-none transition-transform hover:scale-125 cursor-pointer"
                      aria-label={`Rate ${star} star`}
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          isFilled
                            ? 'text-amber-400 fill-amber-400 drop-shadow-xs'
                            : 'text-slate-300 hover:text-amber-200'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Label */}
              <p className="text-xs font-semibold text-slate-700 min-h-[18px]">
                {RATING_DESCRIPTIONS[activeDisplayRating]}
              </p>
            </div>

            {/* Comment Textarea */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3 h-3 text-blue-600" />
                    <span>Session Review &amp; Insights</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    {reviewText.length} / 1000
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  maxLength={1000}
                  placeholder="Share your thoughts on the insights shared during the session (e.g. system design advice, portfolio feedback, or career strategies)..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-left leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1a365d] transition"
                />
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Submitting Feedback to /api/reviews...</span>
                  ) : (
                    <>
                      <span>Submit Feedback</span>
                      <Check className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2 text-xs text-slate-400 hover:text-slate-600 font-medium cursor-pointer transition text-center"
                >
                  Skip for now
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
