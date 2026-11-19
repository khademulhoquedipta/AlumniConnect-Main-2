import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { SessionFeedbackModal } from './SessionFeedbackModal';

export const ModalContainer: React.FC = () => {
  const activeModal = useAppStore((state) => state.activeModal);
  const closeModals = useAppStore((state) => state.closeModals);
  const selectedJob = useAppStore((state) => state.selectedJobForModal);
  const openReferralModal = useAppStore((state) => state.openReferralModal);
  const submitReferral = useAppStore((state) => state.submitReferral);
  const users = useAppStore((state) => state.users);

  // Referral cover note state
  const [coverNote, setCoverNote] = useState(
    'I have 2+ years of hands-on experience building distributed microservices with Go, Docker, and PostgreSQL. I would love to contribute to your team!'
  );
  const [isSubmittingReferral, setIsSubmittingReferral] = useState(false);

  if (!activeModal) return null;

  // Render standalone Session Feedback Modal if active
  if (activeModal === 'feedback') {
    return <SessionFeedbackModal />;
  }

  const poster = selectedJob ? users.find((u) => u.id === selectedJob.posterId) : null;

  const handleReferralSubmit = async () => {
    setIsSubmittingReferral(true);
    await submitReferral(coverNote);
    setIsSubmittingReferral(false);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModals();
      }}
      className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn"
    >
      {/* ──────────────── MODAL 1: JOB DETAIL MODAL ──────────────── */}
      {activeModal === 'jobDetail' && selectedJob && (
        <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto shadow-2xl">
          <button
            onClick={closeModals}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-4 mb-6">
            <div className="w-14 h-14 bg-[#1a1a1a] text-white rounded-xl flex items-center justify-center font-bold text-xl flex-shrink-0">
              {selectedJob.company[0]}
            </div>
            <div>
              <h2 className="font-serif-display text-xl font-bold text-slate-900">{selectedJob.title}</h2>
              <p className="text-blue-600 font-bold text-xs mt-0.5">
                {selectedJob.company} • {selectedJob.location || 'Remote'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-8 space-y-4 text-xs leading-relaxed">
              <div>
                <h4 className="font-bold text-[11px] text-slate-400 tracking-wider uppercase mb-1">
                  ABOUT THE ROLE
                </h4>
                <p className="text-slate-600">{selectedJob.description}</p>
              </div>

              <div>
                <h4 className="font-bold text-[11px] text-slate-400 tracking-wider uppercase mb-1">
                  KEY RESPONSIBILITIES
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-slate-600">
                  {selectedJob.responsibilities?.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="md:col-span-4 space-y-4">
              <div className="bg-blue-50/80 border border-blue-100 rounded-xl p-4 text-xs">
                <div className="flex items-center gap-2 mb-2">
                  <img
                    src={poster?.avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80'}
                    alt="Poster"
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div>
                    <strong className="text-slate-900 block text-[11px]">{poster?.name || 'Alumni'}</strong>
                    <span className="text-[10px] text-slate-500">{poster?.title || poster?.company}</span>
                  </div>
                </div>
                <p className="italic text-slate-600 text-[11px]">
                  "Happy to refer qualified fellow alumni! Tailor your note so I can endorse you strongly."
                </p>
              </div>

              <button
                onClick={() => openReferralModal(selectedJob)}
                className="w-full py-3 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
              >
                Request a Referral →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────── MODAL 2: REFERRAL FORM MODAL ──────────────── */}
      {activeModal === 'referral' && selectedJob && (
        <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto shadow-2xl">
          <button
            onClick={closeModals}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 bg-slate-100 rounded-full cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <h2 className="font-serif-display text-xl font-bold text-slate-900 mb-1">
            Apply for a Referral through {poster?.name || 'Alumni'}
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Complete your referral request details to help {poster?.name || 'the endorser'} provide the best recommendation.
          </p>

          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs mb-4">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Company</span>
              <p className="font-semibold text-slate-900">{selectedJob.company}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Position</span>
              <p className="font-semibold text-slate-900 truncate">{selectedJob.title}</p>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Cover Note for {poster?.name || 'Alumni'}
            </label>
            <textarea
              rows={4}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              maxLength={800}
              placeholder="Explain why you're a great fit for this role..."
              className="w-full p-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#1a365d] leading-relaxed"
            />
            <div className="text-right text-[10px] text-slate-400 mt-1">{coverNote.length} / 800</div>
          </div>

          {/* Attached CV Preview */}
          <div className="bg-slate-100/70 p-3.5 rounded-xl flex items-center justify-between text-xs mb-6 border border-slate-200">
            <div>
              <strong className="text-slate-800">Alex_Chen_Resume.pdf</strong>
              <p className="text-[10px] text-slate-500">2.4 MB • Updated recently</p>
            </div>
            <span className="text-blue-600 font-bold text-xs">PDF Ready</span>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleReferralSubmit}
              disabled={isSubmittingReferral}
              className="flex-1 py-3 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isSubmittingReferral ? 'Submitting Application...' : 'Send Referral Application'}
            </button>
            <button
              onClick={closeModals}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
