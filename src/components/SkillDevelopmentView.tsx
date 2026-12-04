import { BookOpenCheck, Check, Clock, Loader2, RefreshCw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { fetchSkillPlan } from '../services/api';
import type { SkillDevelopmentPlan, StudentProfile } from '../types/career';

interface SkillDevelopmentViewProps {
  profile: StudentProfile;
  targetCareer: string;
  skillPlan: SkillDevelopmentPlan;
  onSetSkillPlan: (plan: SkillDevelopmentPlan) => void;
  onMarkSkillLearned: (skillName: string) => void;
  onUpdateHoursPerDay: (hours: number) => void;
}

export function SkillDevelopmentView({
  profile,
  targetCareer,
  skillPlan,
  onSetSkillPlan,
  onMarkSkillLearned,
  onUpdateHoursPerDay,
}: SkillDevelopmentViewProps) {
  const [hours, setHours] = useState<number>(profile.hoursPerDay || 2.5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      onUpdateHoursPerDay(hours);
      const nextPlan = await fetchSkillPlan(profile, targetCareer, hours);
      onSetSkillPlan(nextPlan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update skill plan.');
    } finally {
      setLoading(false);
    }
  };

  const totalDailyMinutes = skillPlan.dailySchedule.reduce(
    (sum, item) => sum + (item.durationMinutes || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="rounded-xl bg-white p-6 border border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0">
              <BookOpenCheck className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-navy-950">Skill Gap & Daily Learning Plan</h1>
              <p className="text-xs text-slate-500">
                Missing skills, curated learning topics, and a daily study cadence for{' '}
                <span className="font-semibold text-navy-900">{targetCareer}</span>
              </p>
            </div>
          </div>

          <form onSubmit={handleAnalyze} className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3">
              <label htmlFor="sd-hours" className="text-xs font-semibold text-navy-950 whitespace-nowrap">
                Daily study budget:
              </label>
              <input
                id="sd-hours"
                type="range"
                min={1}
                max={6}
                step={0.5}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-28 accent-violet-600"
              />
              <span className="text-xs font-mono tabular-nums font-semibold text-violet-700 w-14">
                {hours} hrs
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  <span>Refresh Skill Analysis</span>
                </>
              )}
            </button>
          </form>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-900"
          >
            {error}
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="font-semibold text-navy-950">Matched existing skills:</span>
          <span className="text-slate-600">
            {skillPlan.existingMatchedSkills.join(' · ') || 'Add skills in Career Guidance'}
          </span>
        </div>
      </section>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Missing Skills & Resources */}
        <section className="xl:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-950">Skills to Develop</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {skillPlan.missingSkills.length} gap areas
            </span>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="rounded-xl bg-white p-6 border border-slate-200 animate-pulse space-y-3"
                >
                  <div className="h-5 w-44 bg-slate-200 rounded" />
                  <div className="h-4 w-full bg-slate-100 rounded" />
                  <div className="h-12 w-full bg-slate-50 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {skillPlan.missingSkills.map((item) => {
                const alreadyLearned = profile.currentSkills.some(
                  (s) => s.toLowerCase() === item.skill.toLowerCase()
                );

                return (
                  <article
                    key={item.skill}
                    className="rounded-xl bg-white p-5 border border-slate-200"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p
                          className={`text-xs font-semibold ${
                            item.priority === 'High'
                              ? 'text-violet-700'
                              : item.priority === 'Medium'
                                ? 'text-navy-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {item.priority} Priority · Est.{' '}
                          <span className="font-mono tabular-nums">{item.estimatedWeeks} weeks</span>
                        </p>
                        <h3 className="mt-0.5 text-base font-bold text-navy-950">{item.skill}</h3>
                      </div>

                      <button
                        type="button"
                        disabled={alreadyLearned}
                        onClick={() => onMarkSkillLearned(item.skill)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          alreadyLearned
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'border border-slate-300 bg-white text-navy-900 hover:border-violet-400 hover:bg-violet-50'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{alreadyLearned ? 'Added to Profile' : 'Mark Learned'}</span>
                      </button>
                    </div>

                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.reason}</p>

                    <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3.5 border-t border-slate-100 text-xs">
                      <div>
                        <p className="font-semibold text-navy-950">Recommended Topics</p>
                        <ul className="mt-1.5 space-y-1 text-slate-600 list-disc list-inside">
                          {item.topics.map((topic) => (
                            <li key={topic}>{topic}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-navy-950">Learning Resources</p>
                        <ul className="mt-1.5 space-y-1.5 text-slate-600">
                          {item.recommendedResources.map((res) => (
                            <li key={res.name}>
                              <span className="font-medium text-navy-900">{res.name}</span>
                              <span className="text-slate-400"> · </span>
                              <span>
                                {res.platform} ({res.format})
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Daily Learning Schedule */}
        <section className="xl:col-span-5 rounded-xl bg-white p-6 border border-slate-200 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-navy-950">Daily Learning Schedule</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Structured around college classes and labs
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums font-semibold text-violet-700">
              <Clock className="h-3.5 w-3.5" />
              {totalDailyMinutes} min/day
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {skillPlan.dailySchedule.map((block, idx) => (
              <div key={`${block.timeSlot}-${idx}`} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono tabular-nums font-semibold text-violet-700">
                    {block.timeSlot}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {block.durationMinutes} min
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-navy-950">{block.activity}</p>
                <p className="mt-0.5 text-xs text-slate-600">{block.focusArea}</p>
              </div>
            ))}
          </div>

          {skillPlan.studyTips.length > 0 && (
            <div className="rounded-lg bg-navy-900 text-slate-100 p-4">
              <p className="text-xs font-semibold text-violet-300">Execution Habits</p>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-200 list-disc list-inside">
                {skillPlan.studyTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
