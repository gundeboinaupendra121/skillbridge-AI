import {
  Check,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Plus,
  Printer,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { fetchResumeReview } from '../services/api';
import type { ResumeData, ResumeReviewResult } from '../types/career';

interface ResumeBuilderViewProps {
  resume: ResumeData;
  onUpdateResume: (resume: ResumeData) => void;
  targetCareer: string;
}

export function ResumeBuilderView({
  resume,
  onUpdateResume,
  targetCareer,
}: ResumeBuilderViewProps) {
  const [rightTab, setRightTab] = useState<'preview' | 'ai-review'>('preview');
  const [review, setReview] = useState<ResumeReviewResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newSkill, setNewSkill] = useState('');

  const handleRunReview = async () => {
    if (!resume.fullName.trim()) {
      setError('Please enter your name on your resume before running AI review.');
      return;
    }
    setError(null);
    setLoading(true);
    setRightTab('ai-review');
    try {
      const result = await fetchResumeReview(resume, targetCareer);
      setReview(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to review resume.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTxt = () => {
    const lines = [
      resume.fullName.toUpperCase(),
      `${resume.location} | ${resume.email} | ${resume.phone}`,
      `${resume.github} | ${resume.linkedin}`,
      '',
      'SUMMARY',
      resume.summary,
      '',
      'EDUCATION',
      resume.educationLine,
      resume.graduationLine,
      `Relevant Coursework: ${resume.relevantCoursework}`,
      '',
      'SKILLS',
      resume.skillsList.join(', '),
      '',
      'EXPERIENCE',
      ...resume.experiences.flatMap((exp) => [
        `${exp.role} — ${exp.organization} (${exp.duration})`,
        ...exp.bullets.map((b) => `  • ${b}`),
        '',
      ]),
      'PROJECTS',
      ...resume.projects.flatMap((proj) => [
        `${proj.name} (${proj.tech})`,
        ...proj.bullets.map((b) => `  • ${b}`),
        '',
      ]),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${resume.fullName.toLowerCase().replace(/\s+/g, '-')}-resume.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const applyImprovedBullet = (original: string, improved: string) => {
    const updatedExps = resume.experiences.map((exp) => ({
      ...exp,
      bullets: exp.bullets.map((b) => (b === original ? improved : b)),
    }));
    const updatedProjs = resume.projects.map((proj) => ({
      ...proj,
      bullets: proj.bullets.map((b) => (b === original ? improved : b)),
    }));
    onUpdateResume({
      ...resume,
      experiences: updatedExps,
      projects: updatedProjs,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <section className="no-print rounded-xl bg-white p-6 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-navy-950">AI Resume Builder & Optimizer</h1>
            <p className="text-xs text-slate-500">
              Tailor your resume and LinkedIn/GitHub profile for{' '}
              <span className="font-semibold text-navy-900">{targetCareer}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-navy-900 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export .TXT</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-navy-900 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / PDF</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleRunReview}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Reviewing...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>Optimize with Gemini AI</span>
              </>
            )}
          </button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="no-print rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Structured Resume Editor */}
        <section className="no-print xl:col-span-5 rounded-xl bg-white p-6 border border-slate-200 space-y-5">
          <h2 className="text-base font-bold text-navy-950">Resume Content</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-navy-950">Full Name</label>
              <input
                type="text"
                value={resume.fullName}
                onChange={(e) => onUpdateResume({ ...resume, fullName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-950">Email</label>
              <input
                type="email"
                value={resume.email}
                onChange={(e) => onUpdateResume({ ...resume, email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-950">GitHub</label>
              <input
                type="text"
                value={resume.github}
                onChange={(e) => onUpdateResume({ ...resume, github: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-950">LinkedIn</label>
              <input
                type="text"
                value={resume.linkedin}
                onChange={(e) => onUpdateResume({ ...resume, linkedin: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-950">Professional Summary</label>
            <textarea
              rows={3}
              value={resume.summary}
              onChange={(e) => onUpdateResume({ ...resume, summary: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-600 focus:outline-none"
            />
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100">
            <label className="block text-xs font-semibold text-navy-950">Education</label>
            <input
              type="text"
              value={resume.educationLine}
              onChange={(e) => onUpdateResume({ ...resume, educationLine: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-600 focus:outline-none"
            />
            <input
              type="text"
              value={resume.graduationLine}
              onChange={(e) => onUpdateResume({ ...resume, graduationLine: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-violet-600 focus:outline-none"
            />
          </div>

          {/* Skills */}
          <div className="pt-3 border-t border-slate-100">
            <label className="block text-xs font-semibold text-navy-950">Skills</label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const clean = newSkill.trim();
                    if (clean && !resume.skillsList.includes(clean)) {
                      onUpdateResume({ ...resume, skillsList: [...resume.skillsList, clean] });
                    }
                    setNewSkill('');
                  }
                }}
                placeholder="Add skill..."
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-violet-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = newSkill.trim();
                  if (clean && !resume.skillsList.includes(clean)) {
                    onUpdateResume({ ...resume, skillsList: [...resume.skillsList, clean] });
                  }
                  setNewSkill('');
                }}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-100"
              >
                Add
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {resume.skillsList.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() =>
                    onUpdateResume({
                      ...resume,
                      skillsList: resume.skillsList.filter((s) => s !== skill),
                    })
                  }
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-navy-900 hover:bg-rose-50 hover:text-rose-700"
                >
                  {skill} ×
                </button>
              ))}
            </div>
          </div>

          {/* Experiences */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-navy-950">Experience</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateResume({
                    ...resume,
                    experiences: [
                      ...resume.experiences,
                      {
                        id: `exp-${Date.now()}`,
                        role: 'New Role Title',
                        organization: 'Organization',
                        duration: '2026 – Present',
                        bullets: ['Describe your measurable contribution...'],
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-800"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Role</span>
              </button>
            </div>

            {resume.experiences.map((exp, eIdx) => (
              <div key={exp.id} className="rounded-lg border border-slate-200 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...resume.experiences];
                      next[eIdx] = { ...exp, role: e.target.value };
                      onUpdateResume({ ...resume, experiences: next });
                    }}
                    className="flex-1 font-semibold text-sm text-navy-950 border-b border-transparent focus:border-violet-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Remove experience"
                    onClick={() =>
                      onUpdateResume({
                        ...resume,
                        experiences: resume.experiences.filter((item) => item.id !== exp.id),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <input
                    type="text"
                    value={exp.organization}
                    onChange={(e) => {
                      const next = [...resume.experiences];
                      next[eIdx] = { ...exp, organization: e.target.value };
                      onUpdateResume({ ...resume, experiences: next });
                    }}
                    className="rounded border border-slate-200 px-2 py-1 focus:border-violet-600 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={exp.duration}
                    onChange={(e) => {
                      const next = [...resume.experiences];
                      next[eIdx] = { ...exp, duration: e.target.value };
                      onUpdateResume({ ...resume, experiences: next });
                    }}
                    className="rounded border border-slate-200 px-2 py-1 focus:border-violet-600 focus:outline-none"
                  />
                </div>

                <textarea
                  rows={3}
                  value={exp.bullets.join('\n')}
                  onChange={(e) => {
                    const next = [...resume.experiences];
                    next[eIdx] = {
                      ...exp,
                      bullets: e.target.value.split('\n'),
                    };
                    onUpdateResume({ ...resume, experiences: next });
                  }}
                  placeholder="One bullet per line..."
                  className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 focus:border-violet-600 focus:outline-none"
                />
              </div>
            ))}
          </div>

          {/* Projects */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-navy-950">Projects</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateResume({
                    ...resume,
                    projects: [
                      ...resume.projects,
                      {
                        id: `res-proj-${Date.now()}`,
                        name: 'New Portfolio Project',
                        tech: 'TypeScript, React',
                        bullets: ['Built end-to-end feature solving real user problem.'],
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-800"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            {resume.projects.map((proj, pIdx) => (
              <div key={proj.id} className="rounded-lg border border-slate-200 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={proj.name}
                    onChange={(e) => {
                      const next = [...resume.projects];
                      next[pIdx] = { ...proj, name: e.target.value };
                      onUpdateResume({ ...resume, projects: next });
                    }}
                    className="flex-1 font-semibold text-sm text-navy-950 border-b border-transparent focus:border-violet-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Remove project"
                    onClick={() =>
                      onUpdateResume({
                        ...resume,
                        projects: resume.projects.filter((item) => item.id !== proj.id),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={proj.tech}
                  onChange={(e) => {
                    const next = [...resume.projects];
                    next[pIdx] = { ...proj, tech: e.target.value };
                    onUpdateResume({ ...resume, projects: next });
                  }}
                  className="w-full rounded border border-slate-200 px-2 py-1 text-xs focus:border-violet-600 focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={proj.bullets.join('\n')}
                  onChange={(e) => {
                    const next = [...resume.projects];
                    next[pIdx] = { ...proj, bullets: e.target.value.split('\n') };
                    onUpdateResume({ ...resume, projects: next });
                  }}
                  className="w-full rounded border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 focus:border-violet-600 focus:outline-none"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Right: Live Resume Preview OR AI Review */}
        <section className="xl:col-span-7 space-y-4">
          <div className="no-print inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
            <button
              type="button"
              onClick={() => setRightTab('preview')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                rightTab === 'preview'
                  ? 'bg-white text-navy-950 shadow-xs'
                  : 'text-slate-600 hover:text-navy-950'
              }`}
            >
              Live Resume Preview
            </button>
            <button
              type="button"
              onClick={() => setRightTab('ai-review')}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                rightTab === 'ai-review'
                  ? 'bg-white text-navy-950 shadow-xs'
                  : 'text-slate-600 hover:text-navy-950'
              }`}
            >
              AI Profile & Resume Suggestions
            </button>
          </div>

          {rightTab === 'preview' ? (
            <div className="print-only-sheet rounded-xl bg-white p-8 sm:p-10 border border-slate-200 text-slate-900 space-y-5">
              <header className="border-b border-slate-300 pb-4">
                <h2 className="text-2xl font-bold text-navy-950 tracking-tight">
                  {resume.fullName}
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  {resume.location} · {resume.email} · {resume.phone} · {resume.github} ·{' '}
                  {resume.linkedin}
                </p>
              </header>

              <div>
                <h3 className="text-xs font-bold tracking-wide text-navy-900 border-b border-slate-200 pb-1">
                  SUMMARY
                </h3>
                <p className="mt-2 text-sm text-slate-700 leading-relaxed">{resume.summary}</p>
              </div>

              <div>
                <h3 className="text-xs font-bold tracking-wide text-navy-900 border-b border-slate-200 pb-1">
                  EDUCATION
                </h3>
                <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-semibold text-navy-950">{resume.educationLine}</span>
                  <span className="text-xs text-slate-600 font-mono tabular-nums">
                    {resume.graduationLine}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Coursework: {resume.relevantCoursework}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold tracking-wide text-navy-900 border-b border-slate-200 pb-1">
                  TECHNICAL SKILLS
                </h3>
                <p className="mt-2 text-sm text-slate-700">{resume.skillsList.join(' · ')}</p>
              </div>

              <div>
                <h3 className="text-xs font-bold tracking-wide text-navy-900 border-b border-slate-200 pb-1">
                  EXPERIENCE
                </h3>
                <div className="mt-2.5 space-y-3.5">
                  {resume.experiences.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex flex-wrap justify-between gap-2 text-sm">
                        <span className="font-semibold text-navy-950">
                          {exp.role} — {exp.organization}
                        </span>
                        <span className="text-xs text-slate-500 font-mono tabular-nums">
                          {exp.duration}
                        </span>
                      </div>
                      <ul className="mt-1 space-y-1 text-xs text-slate-700 list-disc list-inside">
                        {exp.bullets.filter(Boolean).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold tracking-wide text-navy-900 border-b border-slate-200 pb-1">
                  PROJECTS
                </h3>
                <div className="mt-2.5 space-y-3">
                  {resume.projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex flex-wrap justify-between gap-2 text-sm">
                        <span className="font-semibold text-navy-950">{proj.name}</span>
                        <span className="text-xs text-slate-500">{proj.tech}</span>
                      </div>
                      <ul className="mt-1 space-y-1 text-xs text-slate-700 list-disc list-inside">
                        {proj.bullets.filter(Boolean).map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : loading ? (
            <div className="rounded-xl bg-white p-8 border border-slate-200 animate-pulse space-y-4">
              <div className="h-5 w-48 bg-slate-200 rounded" />
              <div className="h-16 w-full bg-slate-100 rounded" />
              <div className="h-24 w-full bg-slate-50 rounded" />
            </div>
          ) : !review ? (
            <div className="rounded-xl bg-white p-8 border border-slate-200 text-center space-y-3">
              <p className="text-base font-bold text-navy-950">
                Get Tailored Resume & Profile Feedback
              </p>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Click "Optimize with Gemini AI" to generate an ATS-ready summary, stronger action-verb
                bullet rewrites, and LinkedIn/GitHub profile improvements.
              </p>
              <button
                type="button"
                onClick={handleRunReview}
                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 px-4 py-2 text-xs font-semibold text-white"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Run AI Review Now</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Tailored Summary */}
              <div className="rounded-xl bg-white p-6 border border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-navy-950">Tailored Summary Suggestion</h3>
                  <button
                    type="button"
                    onClick={() => onUpdateResume({ ...resume, summary: review.tailoredSummary })}
                    className="inline-flex items-center gap-1 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-800 px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Apply Summary</span>
                  </button>
                </div>
                <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">
                  {review.tailoredSummary}
                </p>
              </div>

              {/* Bullet Rewrites */}
              {review.bulletImprovements.length > 0 && (
                <div className="rounded-xl bg-white p-6 border border-slate-200 space-y-4">
                  <h3 className="text-sm font-bold text-navy-950">Bullet-Point Upgrades</h3>
                  {review.bulletImprovements.map((item, idx) => (
                    <div key={idx} className="rounded-lg bg-slate-50 p-4 border border-slate-200/80 space-y-2">
                      <p className="text-xs text-slate-500">
                        <strong className="text-slate-700">Original:</strong> {item.original}
                      </p>
                      <p className="text-sm font-medium text-navy-950">
                        <strong className="text-violet-700">Suggested:</strong> {item.improved}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-xs text-slate-600">{item.rationale}</span>
                        <button
                          type="button"
                          onClick={() => applyImprovedBullet(item.original, item.improved)}
                          className="text-xs font-semibold text-violet-700 hover:text-violet-800 whitespace-nowrap shrink-0"
                        >
                          Apply Rewrite →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Missing Keywords + Profile Suggestions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-white p-5 border border-slate-200">
                  <h3 className="text-sm font-bold text-navy-950">Recommended Keywords</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Click to add directly to skills</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {review.missingKeywords.map((kw) => {
                      const exists = resume.skillsList.some(
                        (s) => s.toLowerCase() === kw.toLowerCase()
                      );
                      return (
                        <button
                          key={kw}
                          type="button"
                          disabled={exists}
                          onClick={() =>
                            onUpdateResume({
                              ...resume,
                              skillsList: [...resume.skillsList, kw],
                            })
                          }
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                            exists
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-50 text-navy-900 hover:border-violet-400 hover:bg-violet-50'
                          }`}
                        >
                          {exists ? `✓ ${kw}` : `+ ${kw}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl bg-white p-5 border border-slate-200 space-y-2.5">
                  <h3 className="text-sm font-bold text-navy-950">Readiness Checklist</h3>
                  {review.checklist.map((chk) => (
                    <div key={chk.label} className="flex items-start gap-2 text-xs">
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 mt-0.5 ${
                          chk.passed ? 'text-emerald-600' : 'text-amber-500'
                        }`}
                      />
                      <div>
                        <p className="font-semibold text-navy-950">{chk.label}</p>
                        <p className="text-slate-600">{chk.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Profile Suggestions */}
              <div className="rounded-xl bg-white p-6 border border-slate-200 space-y-3">
                <h3 className="text-sm font-bold text-navy-950">
                  GitHub & LinkedIn Profile Improvements
                </h3>
                <div className="divide-y divide-slate-100">
                  {review.profileSuggestions.map((sug) => (
                    <div key={sug.area} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-xs font-semibold text-violet-700">{sug.area}</p>
                      <p className="mt-0.5 text-sm text-navy-950 font-medium">
                        {sug.recommendation}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">{sug.impact}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
