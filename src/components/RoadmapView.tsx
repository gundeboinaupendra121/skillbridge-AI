import { CheckCircle2, Circle, Loader2, Map, RefreshCw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { fetchPersonalizedRoadmap } from '../services/api';
import type { CareerRoadmap, StudentProfile } from '../types/career';

interface RoadmapViewProps {
  profile: StudentProfile;
  targetCareer: string;
  onChangeTargetCareer: (career: string) => void;
  roadmap: CareerRoadmap;
  onSetRoadmap: (roadmap: CareerRoadmap) => void;
  onToggleMilestone: (milestoneId: string) => void;
}

export function RoadmapView({
  profile,
  targetCareer,
  onChangeTargetCareer,
  roadmap,
  onSetRoadmap,
  onToggleMilestone,
}: RoadmapViewProps) {
  const [careerInput, setCareerInput] = useState(targetCareer);
  const [timeframeMonths, setTimeframeMonths] = useState<number>(roadmap.timeframeMonths || 3);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allMilestones = roadmap.phases.flatMap((p) => p.milestones);
  const completedCount = allMilestones.filter((m) => m.completed).length;
  const totalCount = allMilestones.length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    const cleanCareer = careerInput.trim();
    if (!cleanCareer) {
      setError('Please enter a target career title before generating a roadmap.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      onChangeTargetCareer(cleanCareer);
      const nextRoadmap = await fetchPersonalizedRoadmap(profile, cleanCareer, timeframeMonths);
      onSetRoadmap(nextRoadmap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate roadmap.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls Header */}
      <section className="rounded-xl bg-white p-6 border border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0">
                <Map className="h-4 w-4" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-navy-950">Personalized Career Roadmap</h1>
                <p className="text-xs text-slate-500">
                  Step-by-step monthly phases and weekly milestones tailored to your schedule
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="rm-career" className="block text-xs font-semibold text-navy-950">
                Target Career
              </label>
              <input
                id="rm-career"
                type="text"
                value={careerInput}
                onChange={(e) => setCareerInput(e.target.value)}
                placeholder="e.g., AI Product Engineer"
                className="mt-1 w-56 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rm-months" className="block text-xs font-semibold text-navy-950">
                Timeframe
              </label>
              <select
                id="rm-months"
                value={timeframeMonths}
                onChange={(e) => setTimeframeMonths(Number(e.target.value))}
                className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none"
              >
                <option value={1}>1 Month Sprint</option>
                <option value={3}>3 Months</option>
                <option value={6}>6 Months</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  <span>Generate Roadmap</span>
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

        {/* Progress Bar + Filter Segmented Control */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-xl">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-navy-950">{roadmap.targetCareer}</span>
              <span className="font-mono tabular-nums text-slate-600">
                {completedCount} of {totalCount} completed ({pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-violet-600 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 self-start sm:self-auto">
            {(
              [
                { id: 'all', label: `All (${totalCount})` },
                { id: 'pending', label: `Pending (${totalCount - completedCount})` },
                { id: 'completed', label: `Completed (${completedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white text-navy-950 shadow-xs'
                    : 'text-slate-600 hover:text-navy-950'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Monthly Phases */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="rounded-xl bg-white p-6 border border-slate-200 animate-pulse space-y-4"
            >
              <div className="h-5 w-56 bg-slate-200 rounded" />
              <div className="h-4 w-3/4 bg-slate-100 rounded" />
              <div className="h-20 w-full bg-slate-50 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {roadmap.phases.map((phase) => {
            const visibleMilestones = phase.milestones.filter((m) => {
              if (filter === 'completed') return m.completed;
              if (filter === 'pending') return !m.completed;
              return true;
            });

            if (visibleMilestones.length === 0) return null;

            const phaseDone = phase.milestones.filter((m) => m.completed).length;

            return (
              <section
                key={phase.monthLabel}
                className="rounded-xl bg-white p-6 border border-slate-200"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-semibold text-violet-700">{phase.monthLabel}</p>
                    <h2 className="mt-0.5 text-base font-bold text-navy-950">{phase.theme}</h2>
                    <p className="mt-1 text-xs text-slate-600">{phase.objective}</p>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {phaseDone}/{phase.milestones.length} milestones complete
                  </span>
                </div>

                <div className="mt-4 divide-y divide-slate-100">
                  {visibleMilestones.map((m) => (
                    <div
                      key={m.id}
                      className="py-4 first:pt-1 last:pb-0 flex items-start gap-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleMilestone(m.id)}
                        aria-label={`Toggle ${m.title}`}
                        className="mt-0.5 text-slate-400 hover:text-violet-600 transition-colors shrink-0"
                      >
                        {m.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-violet-600" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3
                            className={`text-sm font-semibold ${
                              m.completed ? 'text-slate-400 line-through' : 'text-navy-950'
                            }`}
                          >
                            {m.title}
                          </h3>
                          <span className="text-xs text-slate-500 font-mono tabular-nums">
                            {m.weekLabel} · {m.estimatedHours} hrs ·{' '}
                            {m.completed ? 'Completed' : 'Pending'}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                          {m.description}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span>
                            <strong className="font-medium text-navy-900">Deliverable:</strong>{' '}
                            {m.deliverable}
                          </span>
                          <span>
                            <strong className="font-medium text-navy-900">Focus:</strong>{' '}
                            {m.skillsFocused.join(' · ')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
