import React from 'react';
import { Calendar, Clock, ArrowRight, Check, Sparkles } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const AlumniNetworkView: React.FC = () => {
  const currentScreen = useAppStore((state) => state.currentScreen);
  const setScreen = useAppStore((state) => state.setScreen);
  const slots = useAppStore((state) => state.slots);
  const selectedSlotId = useAppStore((state) => state.selectedSlotId);
  const setSelectedSlotId = useAppStore((state) => state.setSelectedSlotId);
  const agendaTopic = useAppStore((state) => state.agendaTopic);
  const setAgendaTopic = useAppStore((state) => state.setAgendaTopic);
  const agendaText = useAppStore((state) => state.agendaText);
  const setAgendaText = useAppStore((state) => state.setAgendaText);
  const createBooking = useAppStore((state) => state.createBooking);
  const users = useAppStore((state) => state.users);

  const asifMentor = users.find((u) => u.id === 'u-asif-mentor') || users[1];
  const activeSlot = slots.find((s) => s.id === selectedSlotId) || slots[0];

  // ──────────────── Screen 1: Available Time Slots ────────────────
  if (currentScreen === 'alumni-network') {
    return (
      <div className="space-y-8 animate-fadeIn">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={() => setScreen('bookings')}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition cursor-pointer"
            >
              ← Back
            </button>
            <span className="text-xs uppercase tracking-wider font-bold text-blue-600">
              Step 1 of 3
            </span>
          </div>
          <h1 className="font-serif-display text-3xl font-bold text-slate-900">
            Book a Mentorship Session
          </h1>
          <div className="flex gap-2.5 mt-4 max-w-md">
            <div className="h-1.5 flex-1 rounded-full bg-[#1a365d]"></div>
            <div className="h-1.5 flex-1 rounded-full bg-slate-200"></div>
            <div className="h-1.5 flex-1 rounded-full bg-slate-200"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Slots Column */}
          <div className="lg:col-span-8 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Available Time Slots</h3>
              <p className="text-sm text-slate-500">
                Choose a session that fits your schedule. All times are displayed in your local timezone.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {slots
                .filter((s) => s.mentorId === asifMentor.id && s.status === 'AVAILABLE')
                .map((slot) => {
                  const isSelected = slot.id === selectedSlotId;
                  return (
                    <div
                      key={slot.id}
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`p-5 rounded-xl border-2 transition-all cursor-pointer relative ${
                        isSelected
                          ? 'border-[#1a365d] bg-blue-50/70 shadow-sm ring-1 ring-[#1a365d]'
                          : 'border-slate-200 bg-white hover:border-blue-400 hover:shadow-xs'
                      }`}
                    >
                      {slot.topic.includes('Career') && (
                        <span className="inline-block text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-800 mb-2">
                          Popular Choice
                        </span>
                      )}
                      <h4 className="font-semibold text-slate-900 text-base mb-2">{slot.topic}</h4>
                      <div className="space-y-1 text-xs text-slate-600 mb-4">
                        <p className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(slot.startTime).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(slot.startTime).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span>⏱ 45 mins</span>
                        {isSelected && (
                          <span className="text-[#1a365d] flex items-center gap-1 font-bold">
                            Selected <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Profile Sidebar */}
          <div className="lg:col-span-4 bg-blue-50/80 border border-blue-100 rounded-2xl p-6 text-center shadow-xs">
            <img
              src={asifMentor.avatar!}
              alt={asifMentor.name}
              className="w-24 h-24 rounded-2xl object-cover mx-auto mb-4 border-2 border-white shadow-sm"
            />
            <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase">
              Your Mentor
            </span>
            <h2 className="font-serif-display text-xl font-bold text-slate-900 mt-1 mb-0.5">
              {asifMentor.name}
            </h2>
            <p className="text-xs text-slate-500 mb-4">{asifMentor.title}</p>

            <div className="flex flex-wrap justify-center gap-1.5 mb-5">
              {asifMentor.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-200/70 text-blue-900 tracking-wide"
                >
                  {tag}
                </span>
              ))}
            </div>

            <p className="text-xs text-slate-600 italic leading-relaxed mb-6">"{asifMentor.bio}"</p>

            <button
              onClick={() => setScreen('agenda-screen')}
              className="w-full py-3.5 px-4 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <span>Continue to Agenda</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ──────────────── Screen 2: Agenda Screen ────────────────
  if (currentScreen === 'agenda-screen') {
    return (
      <div className="space-y-8 animate-fadeIn">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={() => setScreen('alumni-network')}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition cursor-pointer"
            >
              ← Back
            </button>
            <span className="text-xs uppercase tracking-wider font-bold text-blue-600">
              Step 2 of 3
            </span>
          </div>
          <h1 className="font-serif-display text-3xl font-bold text-slate-900">
            Outline Your Agenda
          </h1>
          <div className="flex gap-2.5 mt-4 max-w-md">
            <div className="h-1.5 flex-1 rounded-full bg-[#1a365d]"></div>
            <div className="h-1.5 flex-1 rounded-full bg-[#1a365d]"></div>
            <div className="h-1.5 flex-1 rounded-full bg-slate-200"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Tell Asif what's on your mind</h3>
              <p className="text-sm text-slate-500">
                Sharing a clear agenda helps Asif Ahmed prepare specific architectural &amp; career insights.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Session Topic
              </label>
              <input
                type="text"
                value={agendaTopic}
                onChange={(e) => setAgendaTopic(e.target.value)}
                maxLength={100}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1a365d] text-sm"
                placeholder="e.g. Tech Career Advice & System Design"
              />
              <div className="text-right text-[11px] text-slate-400 mt-1">
                {agendaTopic.length} / 100 CHARACTERS
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Session Agenda &amp; Questions
              </label>
              <textarea
                rows={6}
                value={agendaText}
                onChange={(e) => setAgendaText(e.target.value)}
                maxLength={500}
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1a365d] text-sm leading-relaxed"
                placeholder="E.g., I'd love to discuss my transition from CSE courses to building production distributed microservices..."
              />
              <div className="text-right text-[11px] text-slate-400 mt-1">
                {agendaText.length} / 500 CHARACTERS
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-xs text-slate-700 space-y-2">
              <div className="flex items-center gap-2 font-bold text-blue-700">
                <Sparkles className="w-4 h-4" />
                <span>WRITING TIPS</span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-slate-600">
                <li>Be specific about 2–3 key system design or career questions you want to ask.</li>
                <li>Briefly mention your current academic stage and technical interests.</li>
                <li>Include any GitHub, portfolio, or project context that helps Asif prepare.</li>
              </ul>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setScreen('alumni-network')}
                className="px-5 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => setScreen('confirm-screen')}
                className="px-6 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#1a365d] hover:bg-[#152a48] transition flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <span>Continue to Confirm</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 bg-blue-50/70 border border-blue-100 rounded-2xl p-6 text-center">
            <img
              src={asifMentor.avatar!}
              alt={asifMentor.name}
              className="w-20 h-20 rounded-2xl object-cover mx-auto mb-3"
            />
            <h3 className="font-serif-display text-lg font-bold text-slate-900">{asifMentor.name}</h3>
            <p className="text-xs text-slate-500 mb-3">{asifMentor.title}</p>
            <div className="bg-white/80 p-3 rounded-xl border border-blue-100 text-left text-xs space-y-1 text-slate-600">
              <p className="font-semibold text-slate-800">Booking Summary</p>
              <p>📅 Upcoming Slot Selected</p>
              <p>⏱ 45 minutes session</p>
              <p>🎥 Zoom call link auto-generated</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ──────────────── Screen 3: Confirm Screen ────────────────
  if (currentScreen === 'confirm-screen') {
    return (
      <div className="max-w-xl mx-auto py-8 animate-fadeIn">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <h2 className="font-serif-display text-2xl font-bold text-center text-slate-900 mb-6">
            Review Your Booking
          </h2>

          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl mb-6 border border-slate-100">
            <img
              src={asifMentor.avatar!}
              alt={asifMentor.name}
              className="w-16 h-16 rounded-xl object-cover"
            />
            <div>
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                Your Mentor
              </span>
              <h3 className="font-bold text-slate-900 text-base">{asifMentor.name}</h3>
              <p className="text-xs text-slate-500">{asifMentor.title} at {asifMentor.company}</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 text-sm space-y-3 pb-6">
            <div className="flex justify-between py-2">
              <span className="text-slate-500">Topic:</span>
              <span className="font-semibold text-slate-900 text-right">{agendaTopic}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">Date &amp; Time:</span>
              <span className="font-semibold text-slate-900">
                {new Date(activeSlot.startTime).toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}{' '}
                at{' '}
                {new Date(activeSlot.startTime).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-slate-500">Duration:</span>
              <span className="font-semibold text-slate-900">45 minutes</span>
            </div>
            <div className="pt-2">
              <span className="text-slate-500 text-xs block mb-1">Your Agenda Notes:</span>
              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100 italic">
                "{agendaText}"
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              onClick={() => createBooking()}
              className="w-full py-3.5 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-xl font-bold text-sm transition shadow-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Confirm &amp; Book Session</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setScreen('agenda-screen')}
              className="w-full py-2.5 text-slate-500 hover:text-slate-900 text-xs font-semibold text-center transition cursor-pointer"
            >
              ← Edit Agenda
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ──────────────── Screen 4: Booking Success ────────────────
  if (currentScreen === 'booking-success') {
    return (
      <div className="max-w-md mx-auto text-center py-16 animate-fadeIn">
        <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xs">
          <Check className="w-10 h-10 stroke-[3]" />
        </div>
        <h1 className="font-serif-display text-3xl font-bold text-slate-900 mb-3">Request Sent!</h1>
        <p className="text-slate-500 text-sm mb-8 leading-relaxed">
          Your mentorship booking has been created in the database. Please wait for approval from Asif Ahmed.
        </p>
        <div className="space-y-3">
          <button
            onClick={() => setScreen('bookings')}
            className="w-full py-3.5 px-6 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-xl font-semibold text-sm transition shadow-sm cursor-pointer"
          >
            Go to My Bookings
          </button>
          <button
            onClick={() => setScreen('jobs')}
            className="w-full py-2.5 text-xs text-slate-600 hover:text-slate-900 font-semibold cursor-pointer"
          >
            Explore Alumni Job Postings →
          </button>
        </div>
      </div>
    );
  }

  return null;
};
