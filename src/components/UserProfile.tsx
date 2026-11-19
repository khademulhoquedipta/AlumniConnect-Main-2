import React, { useState, useEffect } from 'react';
import {
  User as UserIcon,
  Briefcase,
  Building,
  Tag,
  Check,
  Sparkles,
  ArrowLeft,
  Save,
  Plus,
  X,
  Shield,
  Clock,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const SUGGESTED_TAGS = [
  'FULL-STACK',
  'SYSTEM DESIGN',
  'CLOUD INFRA',
  'DISTRIBUTED SYSTEMS',
  'PRODUCT STRATEGY',
  'UI/UX',
  'GO',
  'KUBERNETES',
  'POSTGRESQL',
  'AI RESEARCH',
  'CAREER GROWTH',
];

export const UserProfile: React.FC = () => {
  const currentUser = useAppStore((state) => state.currentUser);
  const fetchUserProfile = useAppStore((state) => state.fetchUserProfile);
  const updateUserProfile = useAppStore((state) => state.updateUserProfile);
  const isUpdatingProfile = useAppStore((state) => state.isUpdatingProfile);
  const setScreen = useAppStore((state) => state.setScreen);

  // Form State
  const [name, setName] = useState(currentUser?.name || '');
  const [title, setTitle] = useState(currentUser?.title || '');
  const [company, setCompany] = useState(currentUser?.company || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [avatar, setAvatar] = useState(currentUser?.avatar || '');
  const [tags, setTags] = useState<string[]>(currentUser?.tags || []);
  const [newTagInput, setNewTagInput] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync state when currentUser updates or on initial load
  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setTitle(currentUser.title || '');
      setCompany(currentUser.company || '');
      setBio(currentUser.bio || '');
      setAvatar(currentUser.avatar || '');
      setTags(currentUser.tags || []);
    }
  }, [currentUser]);

  // Tag Handlers
  const handleAddTag = (tagToAdd?: string) => {
    const rawTag = tagToAdd || newTagInput;
    const cleanTag = rawTag.trim().toUpperCase();
    if (!cleanTag) return;
    if (tags.includes(cleanTag)) return;
    if (tags.length >= 15) {
      alert('Maximum 15 tags allowed.');
      return;
    }
    setTags([...tags, cleanTag]);
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await updateUserProfile({
      name,
      title,
      company,
      bio,
      avatar,
      tags,
    });

    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <button
            onClick={() => setScreen('alumni-network')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-2 cursor-pointer transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="font-serif-display text-3xl font-bold text-slate-900">
            Account Profile &amp; Career Attributes
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your public bio, professional role, and mentorship matching tags.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 tracking-wide uppercase">
            Role: {currentUser?.role || 'STUDENT'}
          </span>
          <span className="text-xs text-slate-400">
            ID: {currentUser?.id ? `${currentUser.id.slice(0, 10)}...` : 'N/A'}
          </span>
        </div>
      </div>

      {/* Success Notification Banner */}
      {saveSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800 animate-fadeIn">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
            <span className="font-semibold">
              Profile updated successfully! All changes have been saved to the backend database.
            </span>
          </div>
          <button
            onClick={() => setSaveSuccess(false)}
            className="text-emerald-600 hover:text-emerald-900 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Grid: Form on Left, Live Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xs"
        >
          {/* Avatar and Basic Details */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-blue-600" />
              <span>Identity &amp; Profile Picture</span>
            </h3>

            <div className="flex items-center gap-4">
              <img
                src={avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120'}
                alt={name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-slate-200 shadow-xs"
              />
              <div className="flex-1 space-y-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Avatar Image URL
                </label>
                <input
                  type="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#1a365d]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#1a365d]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={currentUser?.email || ''}
                  disabled
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-400 text-xs cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Professional Title & Company */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-600" />
              <span>Current Position &amp; Organization</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Job / Student Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Senior CSE Student / Full-Stack Engineer"
                  maxLength={100}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#1a365d]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Company / University
                </label>
                <div className="relative">
                  <Building className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. TechFlow / State University"
                    maxLength={100}
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#1a365d]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bio Textarea */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Professional Bio &amp; Goals
              </label>
              <span className="text-[10px] text-slate-400">{bio.length} / 1000 CHARACTERS</span>
            </div>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={1000}
              placeholder="Tell fellow alumni about your technical interests, career goals, or mentoring topics..."
              className="w-full p-3 rounded-lg border border-slate-200 text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-[#1a365d]"
            />
          </div>

          {/* Interest & Expertise Tags */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-blue-600" />
                <span>Expertise &amp; Matching Tags ({tags.length}/15)</span>
              </label>
            </div>

            {/* Active Tags */}
            <div className="flex flex-wrap gap-2 min-h-[36px] p-2 bg-slate-50 rounded-xl border border-slate-200">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-100 text-blue-900 text-xs font-semibold"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-blue-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {tags.length === 0 && (
                <span className="text-xs text-slate-400 italic py-1 px-1">
                  No tags added yet. Choose from suggestions below or type your own.
                </span>
              )}
            </div>

            {/* Add Custom Tag Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Type tag (e.g. POSTGRESQL)..."
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs uppercase focus:outline-none focus:ring-1 focus:ring-[#1a365d]"
              />
              <button
                type="button"
                onClick={() => handleAddTag()}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Tag</span>
              </button>
            </div>

            {/* Quick Suggestions */}
            <div>
              <span className="text-[10px] text-slate-400 block mb-1 uppercase font-bold tracking-wider">
                Suggested Tags:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_TAGS.filter((s) => !tags.includes(s)).map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleAddTag(suggestion)}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 transition cursor-pointer border border-slate-200"
                  >
                    + {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setScreen('alumni-network')}
              className="px-5 py-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="px-6 py-2.5 bg-[#1a365d] hover:bg-[#152a48] text-white rounded-lg text-xs font-bold flex items-center gap-2 transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isUpdatingProfile ? 'Saving Changes...' : 'Save Profile Changes'}</span>
            </button>
          </div>
        </form>

        {/* Live Preview Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Live Public Preview</span>
              </span>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                Card View
              </span>
            </div>

            {/* Preview Card */}
            <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-6 text-center">
              <img
                src={avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                alt={name}
                className="w-20 h-20 rounded-2xl object-cover mx-auto mb-3 shadow-sm border-2 border-white"
              />
              <span className="text-[10px] font-bold text-blue-600 tracking-wider uppercase">
                {currentUser?.role || 'STUDENT'}
              </span>
              <h3 className="font-serif-display text-xl font-bold text-slate-900 mt-1 mb-0.5">
                {name || 'Your Name'}
              </h3>
              <p className="text-xs text-slate-500 mb-3">
                {title || 'Your Professional Title'} {company ? `• ${company}` : ''}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap justify-center gap-1.5 mb-4">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-200/70 text-blue-900 tracking-wide"
                  >
                    {tag}
                  </span>
                ))}
                {tags.length === 0 && (
                  <span className="text-[11px] text-slate-400 italic">No tags selected</span>
                )}
              </div>

              {/* Bio */}
              <p className="text-xs text-slate-600 italic leading-relaxed bg-white/70 p-3 rounded-xl border border-blue-100">
                "{bio || 'Add a bio describing your background and learning goals...'}"
              </p>
            </div>
          </div>

          {/* Account Details & Profile Tips */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-xs pb-3 border-b border-slate-100">
              <Shield className="w-4 h-4 text-emerald-600" />
              <span>Account Status &amp; Verification</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Account Type:</span>
                <span className="font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                  {currentUser?.role || 'STUDENT'}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Verified Email:</span>
                <span className="font-medium text-slate-900 truncate max-w-[180px]">
                  {currentUser?.email || 'N/A'}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Mentorship Status:</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 font-medium text-[11px]">
                  <Check className="w-3 h-3" /> Active
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <h4 className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Profile Visibility Tips
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Adding clear skill tags and a descriptive bio increases your match rate for mentorship sessions and job referral requests.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
