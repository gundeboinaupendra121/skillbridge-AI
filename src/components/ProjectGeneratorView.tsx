import { CheckCircle2, Circle, FolderGit2, GitBranch, Loader2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { fetchProjectIdeas } from '../services/api';
import type { ProjectIdea, StudentProfile } from '../types/career';

interface ProjectGeneratorViewProps {
  profile: StudentProfile;
  targetCareer: string;
  projects: ProjectIdea[];
  onSetProjects: (projects: ProjectIdea[]) => void;
  onToggleProjectStep: (projectId: string, stepIndex: number) => void;
}

export function ProjectGeneratorView({
  profile,
  targetCareer,
  projects,
  onSetProjects,
  onToggleProjectStep,
}: ProjectGeneratorViewProps) {
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Capstone'>(
    'Intermediate'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedGithubId, setExpandedGithubId] = useState<string | null>(
    projects[0]?.id ?? null
  );

  const handleGenerate = async () => {
    setError(null);
    setLoading(true);
    try {
      const nextProjects = await fetchProjectIdeas(profile, targetCareer, difficulty);
      onSetProjects(nextProjects);
      setExpandedGithubId(nextProjects[0]?.id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate project ideas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <section className="rounded-xl bg-white p-6 border border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0">
              <FolderGit2 className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-navy-950">AI Portfolio Project Generator</h1>
              <p className="text-xs text-slate-500">
                Practical projects for <span className="font-semibold text-navy-900">{targetCareer}</span> with step-by-step build plans and GitHub guidance
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(['Beginner', 'Intermediate', 'Capstone'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    difficulty === level
                      ? 'bg-white text-navy-950 shadow-xs'
                      : 'text-slate-600 hover:text-navy-950'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Designing Projects...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Generate Projects</span>
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-900"
          >
            {error}
          </div>
        )}
      </section>

      {/* Project Cards */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="rounded-xl bg-white p-6 border border-slate-200 animate-pulse space-y-4"
            >
              <div className="h-5 w-52 bg-slate-200 rounded" />
              <div className="h-4 w-full bg-slate-100 rounded" />
              <div className="h-24 w-full bg-slate-50 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {projects.map((proj) => {
            const doneCount = proj.completedSteps.length;
            const totalSteps = proj.developmentSteps.length;
            const showGithub = expandedGithubId === proj.id;

            return (
              <article
                key={proj.id}
                className="rounded-xl bg-white p-6 border border-slate-200 space-y-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-violet-700">
                      {proj.difficulty} · {proj.techStack.join(' · ')}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {doneCount}/{totalSteps} steps
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold text-navy-950">{proj.title}</h2>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{proj.description}</p>

                <div className="rounded-lg bg-slate-50 p-3.5 border border-slate-200/70 text-xs space-y-1.5">
                  <p className="text-slate-700">
                    <strong className="font-semibold text-navy-950">Problem solved:</strong>{' '}
                    {proj.problemStatement}
                  </p>
                  <p className="text-slate-700">
                    <strong className="font-semibold text-navy-950">Architecture:</strong>{' '}
                    {proj.architectureSummary}
                  </p>
                </div>

                {/* Interactive Build Checklist */}
                <div>
                  <p className="text-xs font-semibold text-navy-950 mb-2">Development Steps</p>
                  <div className="space-y-2">
                    {proj.developmentSteps.map((step, idx) => {
                      const isDone = proj.completedSteps.includes(idx);
                      return (
                        <button
                          key={`${proj.id}-step-${idx}`}
                          type="button"
                          onClick={() => onToggleProjectStep(proj.id, idx)}
                          className="w-full text-left flex items-start gap-2.5 text-xs py-1 group"
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4 text-violet-600 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="h-4 w-4 text-slate-400 group-hover:text-violet-600 shrink-0 mt-0.5" />
                          )}
                          <span
                            className={
                              isDone ? 'text-slate-400 line-through' : 'text-slate-700'
                            }
                          >
                            {step}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* GitHub Portfolio Guidance */}
                <div className="pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setExpandedGithubId(showGithub ? null : proj.id)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 hover:text-violet-700 transition-colors"
                  >
                    <GitBranch className="h-3.5 w-3.5 text-violet-600" />
                    <span>
                      {showGithub ? 'Hide GitHub Portfolio Guidance' : 'View GitHub Portfolio Guidance'}
                    </span>
                  </button>

                  {showGithub && (
                    <div className="mt-3 rounded-lg bg-navy-950 text-slate-100 p-4 space-y-3 text-xs">
                      <div>
                        <span className="text-slate-400">Suggested Repo: </span>
                        <code className="font-mono text-violet-300">
                          {proj.githubGuidance.suggestedRepoName}
                        </code>
                      </div>

                      <div>
                        <p className="font-semibold text-white">Recommended README Sections</p>
                        <ul className="mt-1 space-y-1 text-slate-300 list-disc list-inside">
                          {proj.githubGuidance.readmeSections.map((sec) => (
                            <li key={sec}>{sec}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="font-semibold text-white">Clean Commit Milestones</p>
                        <ul className="mt-1 space-y-1 font-mono text-[11px] text-violet-200">
                          {proj.githubGuidance.commitMilestones.map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                        </ul>
                      </div>

                      <p className="pt-2 border-t border-navy-800 text-slate-300">
                        <strong className="text-white">Recruiter Tip:</strong>{' '}
                        {proj.githubGuidance.portfolioTip}
                      </p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
