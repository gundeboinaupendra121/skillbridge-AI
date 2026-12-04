import {
  ArrowRight,
  BookOpenCheck,
  BriefcaseBusiness,
  CheckCircle2,
  Circle,
  Compass,
  FileText,
  FolderGit2,
  Map,
  MessageSquareText,
} from 'lucide-react';
import type {
  CareerRoadmap,
  NavSection,
  ProjectIdea,
  SkillDevelopmentPlan,
  StudentProfile,
} from '../types/career';

interface OverviewDashboardProps {
  profile: StudentProfile;
  targetCareer: string;
  roadmap: CareerRoadmap;
  skillPlan: SkillDevelopmentPlan;
  projects: ProjectIdea[];
  onToggleMilestone: (milestoneId: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function OverviewDashboard({
  profile,
  targetCareer,
  roadmap,
  skillPlan,
  projects,
  onToggleMilestone,
  onNavigate,
}: OverviewDashboardProps) {
  const allMilestones = roadmap.phases.flatMap((phase) =>
    phase.milestones.map((m) => ({ ...m, monthLabel: phase.monthLabel }))
  );
  const completedCount = allMilestones.filter((m) => m.completed).length;
  const totalCount = allMilestones.length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const matchedCount = skillPlan.existingMatchedSkills.length;
  const missingCount = skillPlan.missingSkills.length;
  const skillCoveragePct =
    matchedCount + missingCount > 0
      ? Math.round((matchedCount / (matchedCount + missingCount)) * 100)
      : 0;

  const totalProjectSteps = projects.reduce((sum, p) => sum + p.developmentSteps.length, 0);
  const completedProjectSteps = projects.reduce((sum, p) => sum + p.completedSteps.length, 0);

  const nextPendingMilestones = allMilestones.filter((m) => !m.completed).slice(0, 4);

  // Compute phase hours for SVG bar chart
  const phaseChartData = roadmap.phases.map((phase) => {
    const plannedHours = phase.milestones.reduce((acc, m) => acc + (m.estimatedHours || 8), 0);
    const doneHours = phase.milestones
      .filter((m) => m.completed)
      .reduce((acc, m) => acc + (m.estimatedHours || 8), 0);
    return {
      label: phase.monthLabel,
      plannedHours,
      doneHours,
      completed: phase.milestones.filter((m) => m.completed).length,
      total: phase.milestones.length,
    };
  });

  const maxHours = Math.max(10, ...phaseChartData.map((d) => d.plannedHours));

  return (
    <div className="space-y-6">
      {/* Hero Summary Banner */}
      <section className="rounded-xl bg-navy-900 text-white p-6 sm:p-8 border border-navy-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-violet-300">
              {profile.education} · {profile.location || 'Student Workspace'}
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              Welcome back, {profile.name.split(' ')[0]}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
              Your CareerOS is aligned to <span className="font-semibold text-white">{targetCareer}</span>.{' '}
              {profile.careerGoals}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('guidance')}
              className="px-4 py-2.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-sm font-medium text-white border border-navy-700 transition-colors whitespace-nowrap shrink-0"
            >
              Update Career Goals
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Weekly Action Plan</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 4 Computed KPI Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Roadmap Progress</span>
            <Map className="h-4 w-4 text-violet-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-navy-950 font-mono tabular-nums">
              {completionPct}%
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {completedCount}/{totalCount} milestones
            </span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-violet-600 transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Target Skill Coverage</span>
            <BookOpenCheck className="h-4 w-4 text-navy-700" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-navy-950 font-mono tabular-nums">
              {skillCoveragePct}%
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {matchedCount} ready · {missingCount} to build
            </span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-navy-800 transition-all duration-300"
              style={{ width: `${skillCoveragePct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Portfolio Build Progress</span>
            <FolderGit2 className="h-4 w-4 text-violet-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-navy-950 font-mono tabular-nums">
              {projects.length}
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {completedProjectSteps}/{totalProjectSteps} steps done
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-600 truncate">
            Active: {projects[0]?.title || 'Generate a project idea'}
          </p>
        </div>

        <div className="rounded-xl bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Daily Learning Budget</span>
            <Compass className="h-4 w-4 text-navy-700" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-navy-950 font-mono tabular-nums">
              {profile.hoursPerDay} hrs
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              ~{Math.round(profile.hoursPerDay * 7)} hrs / week
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-600">
            {skillPlan.dailySchedule.length} structured daily study blocks
          </p>
        </div>
      </section>

      {/* Analytics Row: SVG Phase Effort Chart + Skill Gap Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: SVG Bar Chart */}
        <div className="lg:col-span-7 rounded-xl bg-white p-6 border border-slate-200 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-navy-950">
                Roadmap Effort & Completion by Phase
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Planned study hours vs. completed milestone hours across your {roadmap.timeframeMonths}-month track
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-semibold text-violet-700 hover:text-violet-800 whitespace-nowrap shrink-0"
            >
              Open Full Roadmap
            </button>
          </div>

          <div className="mt-6">
            <svg
              viewBox="0 0 560 190"
              className="w-full h-48 overflow-visible"
              role="img"
              aria-label="Bar chart of planned versus completed roadmap hours per month"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                const y = 150 - tick * 120;
                const val = Math.round(tick * maxHours);
                return (
                  <g key={tick}>
                    <line x1={38} x2={540} y1={y} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                    <text
                      x={30}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {val}h
                    </text>
                  </g>
                );
              })}

              {phaseChartData.map((d, idx) => {
                const groupWidth = 490 / Math.max(phaseChartData.length, 1);
                const centerX = 50 + idx * groupWidth + groupWidth / 2;
                const plannedH = (d.plannedHours / maxHours) * 120;
                const doneH = (d.doneHours / maxHours) * 120;
                const barW = 28;
                return (
                  <g key={d.label}>
                    {/* Planned */}
                    <rect
                      x={centerX - barW - 3}
                      y={150 - plannedH}
                      width={barW}
                      height={Math.max(plannedH, 4)}
                      rx={5}
                      fill="#13224d"
                      opacity={0.18}
                    />
                    {/* Completed */}
                    <rect
                      x={centerX + 3}
                      y={150 - doneH}
                      width={barW}
                      height={Math.max(doneH, 4)}
                      rx={5}
                      fill="#7c3aed"
                    />
                    <text
                      x={centerX}
                      y={170}
                      textAnchor="middle"
                      className="fill-slate-700 text-[11px] font-medium"
                    >
                      {d.label}
                    </text>
                    <text
                      x={centerX}
                      y={184}
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {d.completed}/{d.total} done
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="mt-2 flex items-center justify-end gap-5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-navy-800/20 inline-block" />
                Planned Hours
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-violet-600 inline-block" />
                Completed Hours
              </span>
            </div>
          </div>
        </div>

        {/* Right: Priority Skill Gaps */}
        <div className="lg:col-span-5 rounded-xl bg-white p-6 border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-navy-950">Priority Skill Gaps</h2>
              <button
                type="button"
                onClick={() => onNavigate('skills')}
                className="text-xs font-semibold text-violet-700 hover:text-violet-800 whitespace-nowrap shrink-0"
              >
                Study Schedule
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Skills needed to close the gap to {targetCareer}
            </p>

            <div className="mt-5 divide-y divide-slate-100">
              {skillPlan.missingSkills.slice(0, 4).map((gap) => (
                <div key={gap.skill} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-navy-950 truncate">{gap.skill}</span>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        gap.priority === 'High'
                          ? 'text-violet-700'
                          : gap.priority === 'Medium'
                            ? 'text-navy-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {gap.priority} · <span className="font-mono tabular-nums">{gap.estimatedWeeks}w</span>
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-1">{gap.reason}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-600">
            Verified strengths:{' '}
            <span className="font-medium text-navy-900">
              {skillPlan.existingMatchedSkills.join(' · ') || 'None matched yet'}
            </span>
          </div>
        </div>
      </section>

      {/* Bottom Row: Next Milestones + CareerOS Module Launcher */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl bg-white p-6 border border-slate-200">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-navy-950">Up Next on Your Roadmap</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Check off milestones here as you complete them
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-semibold text-violet-700 hover:text-violet-800 whitespace-nowrap shrink-0"
            >
              View All
            </button>
          </div>

          {nextPendingMilestones.length === 0 ? (
            <div className="mt-6 rounded-lg bg-slate-50 p-6 text-center border border-slate-200/70">
              <p className="text-sm font-semibold text-navy-950">
                All current milestones completed
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Head to Roadmap to generate your next career phase or explore a new target track.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {nextPendingMilestones.map((m) => (
                <div key={m.id} className="py-3.5 flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleMilestone(m.id)}
                    aria-label={`Mark ${m.title} as completed`}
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
                      <p className="text-sm font-semibold text-navy-950">{m.title}</p>
                      <span className="text-xs text-slate-500 font-mono tabular-nums">
                        {m.monthLabel} · {m.weekLabel} · {m.estimatedHours}h
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{m.deliverable}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl bg-white p-6 border border-slate-200">
          <h2 className="text-base font-semibold text-navy-950">CareerOS Quick Tools</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Jump straight into any AI workspace module
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            {[
              {
                section: 'projects' as NavSection,
                title: 'AI Project Generator',
                desc: 'Get tailored builds with GitHub README guidance',
                icon: FolderGit2,
              },
              {
                section: 'opportunities' as NavSection,
                title: 'Verified Opportunity Finder',
                desc: 'Search real hackathons, internships & scholarships',
                icon: BriefcaseBusiness,
              },
              {
                section: 'resume' as NavSection,
                title: 'AI Resume Builder',
                desc: 'Tailor bullet points & export a clean ATS resume',
                icon: FileText,
              },
              {
                section: 'assistant' as NavSection,
                title: 'AI Career Assistant',
                desc: 'Get a session-aware weekly action plan',
                icon: MessageSquareText,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.section}
                  type="button"
                  onClick={() => onNavigate(item.section)}
                  className="w-full text-left flex items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 hover:border-violet-300 hover:bg-violet-50/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-950 truncate">{item.title}</p>
                      <p className="text-xs text-slate-500 truncate">{item.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
