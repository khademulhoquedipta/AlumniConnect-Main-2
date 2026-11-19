import React from 'react';
import { Clock } from 'lucide-react';
import { JobPost } from '../types/schema';
import { useAppStore } from '../store/useAppStore';

interface JobCardProps {
  job: JobPost;
}

export const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const openJobDetail = useAppStore((state) => state.openJobDetail);
  const openReferralModal = useAppStore((state) => state.openReferralModal);
  const users = useAppStore((state) => state.users);

  const poster = users.find((u) => u.id === job.posterId);
  const percentUsed = ((job.maxReferrals - job.remainingReferrals) / job.maxReferrals) * 100;
  const isAlmostFull = job.remainingReferrals <= 1;

  // Company badge colors
  const getCompanyBg = (name: string) => {
    if (name.includes('Google')) return 'bg-blue-50 text-blue-600';
    if (name.includes('McKinsey')) return 'bg-orange-50 text-orange-600';
    if (name.includes('Amazon')) return 'bg-emerald-50 text-emerald-600';
    return 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 relative flex flex-col justify-between hover:shadow-md transition-shadow">
      <div>
        {/* Status tag */}
        <span
          className={`absolute top-4 right-4 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
            isAlmostFull ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
          }`}
        >
          {isAlmostFull ? '1 SPOT LEFT' : 'OPEN'}
        </span>

        {/* Company Icon */}
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-lg mb-4 ${getCompanyBg(
            job.company
          )}`}
        >
          {job.company[0]}
        </div>

        <h3 className="font-bold text-base text-slate-900 mb-1 leading-snug">{job.title}</h3>
        <p className="text-xs text-slate-500 mb-3">
          Posted by <span className="font-semibold text-slate-700">{poster?.name || 'Alumni'}</span>{' '}
          ({job.company})
        </p>

        <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">{job.description}</p>
      </div>

      <div>
        {/* Referral progress bar */}
        <div className="mb-4">
          <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-1.5 uppercase">
            <span>Referral Progress</span>
            <span>
              {job.maxReferrals - job.remainingReferrals}/{job.maxReferrals} SPOTS
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isAlmostFull ? 'bg-amber-500' : 'bg-[#1a365d]'
              }`}
              style={{ width: `${percentUsed}%` }}
            ></div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Deadline: {new Date(job.deadline).toLocaleDateString()}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
          <button
            onClick={() => openReferralModal(job)}
            className="py-2 px-3 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-lg text-xs font-semibold text-center transition cursor-pointer"
          >
            Request Referral
          </button>
          <button
            onClick={() => openJobDetail(job)}
            className="py-2 px-3 bg-blue-50 hover:bg-blue-100 text-[#1a365d] border border-blue-200 rounded-lg text-xs font-semibold text-center transition cursor-pointer"
          >
            View Job
          </button>
        </div>
      </div>
    </div>
  );
};
