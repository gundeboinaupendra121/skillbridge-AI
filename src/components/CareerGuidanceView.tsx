import { Check, Compass, Loader2, Plus, Sparkles, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { fetchCareerGuidance } from '../services/api';
import type { CareerRecommendation, NavSection, StudentProfile } from '../types/career';

interface CareerGuidanceViewProps {
  profile: StudentProfile;
  onUpdateProfile: (profile: StudentProfile) => void;
  recommendations: CareerRecommendation[];
  onSetRecommendations: (recs: CareerRecommendation[]) => void;
  targetCareer: string;
  onSelectTargetCareer: (careerTitle: string) => void;
  onNavigate: (section: NavSection) => void;
}

function TokenEditor({
  label,
  items,
  placeholder,
  onAdd,
  onRemove,
}: {
  label: string;
  items: string[];
  placeholder: string;
  onAdd: (val: string) => void;
  onRemove: (idx: number) => void;
}) {
  const [draft, setDraft] = useState('');

  const handleAdd = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!items.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      onAdd(clean);
    }
    setDraft('');
  };

  return (
    <div>
      <label className="block text-xs font-semibold text-navy-950">{label}</label>
      <div className="mt-1.5 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className="flex-1 min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>
      {items.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {items.map((item, idx) => (
            <button
              key={`${item}-${idx}`}
              type="button"
              onClick={() => onRemove(idx)}
              title={`Remove ${item}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-navy-900 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 transition-colors"
            >
              <span>{item}</span>
              <X className="h-3 w-3 opacity-60" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function CareerGuidanceView({
  profile,
  onUpdateProfile,
  recommendations,
  onSetRecommendations,
  targetCareer,
  onSelectTargetCareer,
  onNavigate,
}: CareerGuidanceViewProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setError(null);

    if (!profile.education.trim() || !profile.major.trim()) {
      setValidationError('Please enter your education level and major.');
      return;
    }
    if (profile.interests.length === 0 || profile.strengths.length === 0) {
      setValidationError('Please add at least one interest and one personal strength.');
      return;
    }
    if (profile.careerGoals.trim().length < 10) {
      setValidationError('Please describe your career goals in at least a short sentence.');
      return;
    }

    setLoading(true);
    try {
      const recs = await fetchCareerGuidance(profile);
      onSetRecommendations(recs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate career recommendations.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Student Profile Intake Form */}
      <section className="xl:col-span-5 rounded-xl bg-white p-6 border border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-navy-950">Student Career Profile</h1>
            <p className="text-xs text-slate-500">
              Tell SkillBridge AI about your background to discover matched career paths
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="cg-name" className="block text-xs font-semibold text-navy-950">
                Full Name
              </label>
              <input
                id="cg-name"
                type="text"
                value={profile.name}
                onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                required
              />
            </div>
            <div>
              <label htmlFor="cg-year" className="block text-xs font-semibold text-navy-950">
                Academic Year
              </label>
              <input
                id="cg-year"
                type="text"
                value={profile.year}
                onChange={(e) => onUpdateProfile({ ...profile, year: e.target.value })}
                placeholder="e.g., Junior (Class of 2028)"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="cg-edu" className="block text-xs font-semibold text-navy-950">
                Education Program
              </label>
              <input
                id="cg-edu"
                type="text"
                value={profile.education}
                onChange={(e) => onUpdateProfile({ ...profile, education: e.target.value })}
                placeholder="e.g., B.S. in Computer Science"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                required
              />
            </div>
            <div>
              <label htmlFor="cg-major" className="block text-xs font-semibold text-navy-950">
                Major / Focus Area
              </label>
              <input
                id="cg-major"
                type="text"
                value={profile.major}
                onChange={(e) => onUpdateProfile({ ...profile, major: e.target.value })}
                placeholder="e.g., Computer Science"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
                required
              />
            </div>
          </div>

          <TokenEditor
            label="Interests"
            items={profile.interests}
            placeholder="Add an interest (e.g., Applied AI, FinTech)"
            onAdd={(val) =>
              onUpdateProfile({ ...profile, interests: [...profile.interests, val] })
            }
            onRemove={(idx) =>
              onUpdateProfile({
                ...profile,
                interests: profile.interests.filter((_, i) => i !== idx),
              })
            }
          />

          <TokenEditor
            label="Personal Strengths"
            items={profile.strengths}
            placeholder="Add a strength (e.g., Systems debugging)"
            onAdd={(val) =>
              onUpdateProfile({ ...profile, strengths: [...profile.strengths, val] })
            }
            onRemove={(idx) =>
              onUpdateProfile({
                ...profile,
                strengths: profile.strengths.filter((_, i) => i !== idx),
              })
            }
          />

          <TokenEditor
            label="Current Technical & Soft Skills"
            items={profile.currentSkills}
            placeholder="Add a skill (e.g., TypeScript, Python)"
            onAdd={(val) =>
              onUpdateProfile({ ...profile, currentSkills: [...profile.currentSkills, val] })
            }
            onRemove={(idx) =>
              onUpdateProfile({
                ...profile,
                currentSkills: profile.currentSkills.filter((_, i) => i !== idx),
              })
            }
          />

          <div>
            <label htmlFor="cg-goals" className="block text-xs font-semibold text-navy-950">
              Career Goals
            </label>
            <textarea
              id="cg-goals"
              rows={3}
              value={profile.careerGoals}
              onChange={(e) => onUpdateProfile({ ...profile, careerGoals: e.target.value })}
              placeholder="Describe what roles, internships, or outcomes you are aiming for..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
              required
            />
          </div>

          {validationError && (
            <div
              role="alert"
              className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
            >
              {validationError}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-900"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing Profile with Gemini AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Recommend Career Paths</span>
              </>
            )}
          </button>
        </form>
      </section>

      {/* Right: AI Career Recommendations */}
      <section className="xl:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-950">Recommended Career Paths</h2>
            <p className="text-xs text-slate-500">
              Tailored explanations showing why each path aligns with your profile
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 font-mono tabular-nums">
            {recommendations.length} paths shown
          </span>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-xl bg-white p-6 border border-slate-200 animate-pulse space-y-3"
              >
                <div className="h-5 w-48 bg-slate-200 rounded" />
                <div className="h-4 w-full bg-slate-100 rounded" />
                <div className="h-4 w-5/6 bg-slate-100 rounded" />
                <div className="h-16 w-full bg-slate-50 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec) => {
              const isSelected = targetCareer.toLowerCase() === rec.title.toLowerCase();
              return (
                <article
                  key={rec.title}
                  className={`rounded-xl bg-white p-6 border transition-colors ${
                    isSelected ? 'border-violet-600 ring-1 ring-violet-600/20' : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-violet-700">
                        {rec.entryCompensation} · {rec.growthOutlook}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-navy-950">{rec.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectTargetCareer(rec.title)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'bg-navy-900 text-white'
                          : 'border border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-100'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                      <span>{isSelected ? 'Active Target Career' : 'Set as Target Career'}</span>
                    </button>
                  </div>

                  <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">{rec.fitSummary}</p>

                  <div className="mt-4 rounded-lg bg-slate-50 p-4 border border-slate-200/70">
                    <p className="text-xs font-semibold text-navy-950">
                      Why this matches your interests & strengths
                    </p>
                    <p className="mt-1 text-sm text-slate-700 leading-relaxed">
                      {rec.whyItMatches}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <p className="font-semibold text-navy-950">Typical Entry Roles</p>
                      <p className="mt-1 text-slate-600">{rec.keyRoles.join(' · ')}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-navy-950">Core Skills Needed</p>
                      <p className="mt-1 text-slate-600">{rec.coreSkillsNeeded.join(' · ')}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <p className="text-slate-600">
                      <span className="font-semibold text-navy-950">Recommended first step:</span>{' '}
                      {rec.firstStep}
                    </p>
                    {isSelected && (
                      <button
                        type="button"
                        onClick={() => onNavigate('roadmap')}
                        className="font-semibold text-violet-700 hover:text-violet-800 whitespace-nowrap shrink-0"
                      >
                        Build Roadmap for This Track →
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
