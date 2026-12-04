import {
  BriefcaseBusiness,
  ExternalLink,
  Globe,
  Loader2,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { isSafeHttpUrl, searchVerifiedOpportunities } from '../services/api';
import type {
  OpportunityCategory,
  OpportunitySearchResult,
  StudentProfile,
} from '../types/career';

interface OpportunityFinderViewProps {
  profile: StudentProfile;
  targetCareer: string;
}

const CATEGORIES: OpportunityCategory[] = [
  'All',
  'Hackathons',
  'Internships',
  'Scholarships',
  'Workshops',
];

export function OpportunityFinderView({
  profile,
  targetCareer,
}: OpportunityFinderViewProps) {
  const [category, setCategory] = useState<OpportunityCategory>('All');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OpportunitySearchResult | null>(null);

  const runSearch = async (selectedCategory: OpportunityCategory, customKeyword: string) => {
    setError(null);
    setLoading(true);
    try {
      const data = await searchVerifiedOpportunities(
        profile,
        targetCareer,
        selectedCategory,
        customKeyword.trim()
      );
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete live opportunity search right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(category, keyword);
  };

  return (
    <div className="space-y-6">
      {/* Search & Verification Header */}
      <section className="rounded-xl bg-white p-6 border border-slate-200 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-navy-900 text-white flex items-center justify-center shrink-0">
              <BriefcaseBusiness className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-navy-950">Verified Opportunity Finder</h1>
              <p className="text-xs text-slate-500">
                Live Google Search grounded discovery for hackathons, internships, scholarships, and workshops
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-navy-800 bg-slate-100 px-3 py-1.5 rounded-lg self-start lg:self-auto">
            <ShieldCheck className="h-4 w-4 text-violet-600 shrink-0" />
            <span>Live web-grounded results only — no invented deadlines</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg w-fit">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-white text-navy-950 shadow-xs'
                    : 'text-slate-600 hover:text-navy-950'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={`Filter by topic, region, or host (e.g., ${targetCareer}, MLH, NSF, undergraduate)`}
                className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Searching Live Web...</span>
                </>
              ) : (
                <>
                  <Globe className="h-4 w-4" />
                  <span>Search Verified Opportunities</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-900"
          >
            {error}
          </div>
        )}
      </section>

      {/* Results Area */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="rounded-xl bg-white p-6 border border-slate-200 animate-pulse space-y-3"
            >
              <div className="h-4 w-32 bg-slate-200 rounded" />
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="h-12 w-full bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : !result ? (
        <section className="rounded-xl bg-white p-8 border border-slate-200 text-center max-w-3xl mx-auto">
          <div className="mx-auto h-11 w-11 rounded-lg bg-navy-900 text-white flex items-center justify-center">
            <Globe className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-bold text-navy-950">
            Search Verified Real-World Opportunities
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-xl mx-auto">
            SkillBridge AI never displays pre-written or fabricated listings. Run a live search to
            pull real hackathons, internships, scholarships, and workshops with verified source
            links.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {(
              [
                { label: 'Find Student Hackathons', cat: 'Hackathons', kw: 'university student' },
                { label: 'Find Tech Internships', cat: 'Internships', kw: targetCareer },
                { label: 'Find STEM Scholarships', cat: 'Scholarships', kw: 'undergraduate STEM' },
                { label: 'Find Technical Workshops', cat: 'Workshops', kw: targetCareer },
              ] as const
            ).map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setCategory(preset.cat);
                  setKeyword(preset.kw);
                  runSearch(preset.cat, preset.kw);
                }}
                className="rounded-lg border border-slate-300 bg-slate-50 hover:border-violet-400 hover:bg-violet-50 px-3.5 py-2 text-xs font-semibold text-navy-900 transition-colors whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <p className="font-medium text-navy-950">{result.querySummary}</p>
            <span className="font-mono tabular-nums text-slate-500">
              {result.opportunities.length} grounded items · {result.sources.length} web sources
            </span>
          </div>

          {result.opportunities.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.opportunities.map((opp, idx) => (
                <article
                  key={`${opp.title}-${idx}`}
                  className="rounded-xl bg-white p-5 border border-slate-200 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium text-violet-700">
                      {opp.category} · {opp.organization}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-navy-950">{opp.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{opp.summary}</p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
                    <p className="text-slate-700">
                      <strong className="font-semibold text-navy-950">Eligibility:</strong>{' '}
                      {opp.eligibility}
                    </p>
                    <p className="text-slate-700">
                      <strong className="font-semibold text-navy-950">Deadline:</strong>{' '}
                      <span className="font-mono tabular-nums">{opp.deadline}</span>
                      {!opp.deadlineVerified && (
                        <span className="text-slate-500"> (unconfirmed in snippet)</span>
                      )}
                    </p>
                    <div className="pt-1 flex items-center justify-between gap-2">
                      <span className="text-slate-500 truncate">Source: {opp.sourceName}</span>
                      {isSafeHttpUrl(opp.verifiedUrl) && (
                        <a
                          href={opp.verifiedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-violet-700 hover:text-violet-800 whitespace-nowrap shrink-0"
                        >
                          <span>Official Link</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-white p-6 border border-slate-200 text-sm text-slate-700 whitespace-pre-wrap">
              {result.rawNotes ||
                'No structured listings matched all verification filters. Check the verified web sources below.'}
            </div>
          )}

          {/* Grounded Web Sources */}
          {result.sources.length > 0 && (
            <section className="rounded-xl bg-white p-6 border border-slate-200">
              <h3 className="text-sm font-bold text-navy-950">Verified Search Sources</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Direct links retrieved from Google Search grounding for your verification
              </p>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {result.sources.map((src) =>
                  isSafeHttpUrl(src.uri) ? (
                    <a
                      key={src.uri}
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs hover:border-violet-400 hover:bg-violet-50/40 transition-colors"
                    >
                      <span className="font-medium text-navy-900 truncate">{src.title}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-violet-700 shrink-0" />
                    </a>
                  ) : null
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
