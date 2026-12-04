import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  ChatMessage,
  OpportunityCategory,
  ResumeData,
  StudentProfile,
} from './src/types/career';

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

const app = express();
app.use(express.json({ limit: '1mb' }));

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function cleanString(value: unknown, maxLen = 1200): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanStringArray(value: unknown, maxItems = 25, maxLen = 120): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeProfile(raw: unknown): StudentProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  const education = cleanString(p.education, 200);
  const careerGoals = cleanString(p.careerGoals, 1000);
  const interests = cleanStringArray(p.interests, 20, 80);
  const strengths = cleanStringArray(p.strengths, 20, 80);

  if (!education && !careerGoals && interests.length === 0) {
    return null;
  }

  return {
    id: cleanString(p.id, 60) || 'custom-student',
    name: cleanString(p.name, 100) || 'Student',
    education: education || 'Undergraduate Student',
    major: cleanString(p.major, 120) || 'General Studies',
    year: cleanString(p.year, 80) || 'Current Student',
    gpa: cleanString(p.gpa, 40),
    location: cleanString(p.location, 100),
    interests,
    strengths,
    currentSkills: cleanStringArray(p.currentSkills, 30, 80),
    careerGoals: careerGoals || 'Explore high-impact career paths',
    hoursPerDay:
      typeof p.hoursPerDay === 'number' && Number.isFinite(p.hoursPerDay)
        ? Math.min(Math.max(p.hoursPerDay, 0.5), 12)
        : 2,
  };
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isNonRetryable =
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('400') ||
        msg.includes('403') ||
        msg.includes('404');
      if (isNonRetryable || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 600 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function handleGeminiError(res: Response, err: unknown, fallbackMessage: string) {
  console.error('[SkillBridge AI Error]', err);
  const raw = err instanceof Error ? err.message : String(err);

  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    res.status(403).json({
      error:
        'Gemini API access was denied. Please verify your GEMINI_API_KEY in the Settings > Secrets panel.',
    });
    return;
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    res.status(429).json({
      error:
        'Gemini API rate limit reached. Please wait a moment and try again, or check your quota in Settings > Secrets.',
    });
    return;
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    res.status(404).json({
      error: 'The requested Gemini model is unavailable right now. Please try again shortly.',
    });
    return;
  }

  res.status(500).json({ error: fallbackMessage });
}

function parseJsonSafe<T>(rawText: string | undefined, fallback: T): T {
  if (!rawText) return fallback;
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (match?.[1]) {
      try {
        return JSON.parse(match[1].trim()) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

app.get('/api/health', (_req: Request, res: Response) => {
  const hasKey = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
  );
  res.json({ ok: true, aiConfigured: hasKey });
});

// 1. AI Career Guidance
app.post('/api/career/guidance', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const profile = sanitizeProfile(req.body?.profile);
  if (!profile) {
    res.status(400).json({
      error: 'Please provide your education, interests, strengths, and career goals.',
    });
    return;
  }

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Analyze this college student's profile and recommend 3 to 4 distinct, realistic, high-fit career paths. Explain specifically WHY each career matches their stated interests, strengths, and education.

Student Profile:
- Education: ${profile.education} (${profile.major}, ${profile.year})
- Interests: ${profile.interests.join(', ') || 'Not specified'}
- Strengths: ${profile.strengths.join(', ') || 'Not specified'}
- Current Skills: ${profile.currentSkills.join(', ') || 'Beginner'}
- Career Goals: ${profile.careerGoals}`,
        config: {
          systemInstruction:
            'You are an expert university career advisor. Be grounded, practical, encouraging, and specific to college students. Connect every recommendation explicitly to the student profile.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    fitSummary: { type: Type.STRING },
                    whyItMatches: { type: Type.STRING },
                    keyRoles: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    coreSkillsNeeded: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    growthOutlook: { type: Type.STRING },
                    entryCompensation: { type: Type.STRING },
                    firstStep: { type: Type.STRING },
                  },
                  required: [
                    'title',
                    'fitSummary',
                    'whyItMatches',
                    'keyRoles',
                    'coreSkillsNeeded',
                    'growthOutlook',
                    'entryCompensation',
                    'firstStep',
                  ],
                },
              },
            },
            required: ['recommendations'],
          },
        },
      })
    );

    const parsed = parseJsonSafe<{ recommendations: unknown[] }>(response.text, {
      recommendations: [],
    });

    if (!parsed.recommendations.length) {
      res.status(502).json({
        error: 'Received an empty response from Gemini. Please try generating again.',
      });
      return;
    }

    res.json(parsed);
  } catch (err) {
    handleGeminiError(res, err, 'Failed to generate AI career guidance. Please try again.');
  }
});

// 2. Personalized Roadmap
app.post('/api/career/roadmap', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const profile = sanitizeProfile(req.body?.profile);
  const targetCareer = cleanString(req.body?.targetCareer, 140);
  const timeframeMonthsRaw = Number(req.body?.timeframeMonths);
  const timeframeMonths = Number.isFinite(timeframeMonthsRaw)
    ? Math.min(Math.max(Math.round(timeframeMonthsRaw), 1), 6)
    : 3;

  if (!profile || !targetCareer) {
    res.status(400).json({
      error: 'Please select a target career and ensure your student profile is filled out.',
    });
    return;
  }

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Create a realistic, step-by-step ${timeframeMonths}-month personalized career roadmap for a college student targeting "${targetCareer}".
Divide the roadmap into monthly phases (Month 1, Month 2, etc.), and divide each month into concrete weekly milestones with clear deliverables and realistic weekly hours (respecting their ${profile.hoursPerDay} hrs/day budget).

Student Context:
- Education: ${profile.education} (${profile.major})
- Current Skills: ${profile.currentSkills.join(', ') || 'Foundational'}
- Strengths: ${profile.strengths.join(', ') || 'General problem solving'}
- Goal: ${profile.careerGoals}`,
        config: {
          systemInstruction:
            'You are a structured career curriculum designer. Produce practical, concrete, achievable weekly milestones for a busy college student.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              targetCareer: { type: Type.STRING },
              timeframeMonths: { type: Type.INTEGER },
              summary: { type: Type.STRING },
              phases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    monthLabel: { type: Type.STRING },
                    theme: { type: Type.STRING },
                    objective: { type: Type.STRING },
                    milestones: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          weekLabel: { type: Type.STRING },
                          title: { type: Type.STRING },
                          description: { type: Type.STRING },
                          deliverable: { type: Type.STRING },
                          estimatedHours: { type: Type.INTEGER },
                          skillsFocused: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                        },
                        required: [
                          'id',
                          'weekLabel',
                          'title',
                          'description',
                          'deliverable',
                          'estimatedHours',
                          'skillsFocused',
                        ],
                      },
                    },
                  },
                  required: ['monthLabel', 'theme', 'objective', 'milestones'],
                },
              },
            },
            required: ['targetCareer', 'timeframeMonths', 'summary', 'phases'],
          },
        },
      })
    );

    const parsed = parseJsonSafe<{
      targetCareer: string;
      timeframeMonths: number;
      summary: string;
      phases: Array<{
        monthLabel: string;
        theme: string;
        objective: string;
        milestones: Array<Record<string, unknown>>;
      }>;
    } | null>(response.text, null);

    if (!parsed || !parsed.phases?.length) {
      res.status(502).json({ error: 'Could not structure the roadmap. Please try again.' });
      return;
    }

    // Ensure every milestone starts with completed: false and a unique id
    const normalized = {
      ...parsed,
      phases: parsed.phases.map((phase, pIdx) => ({
        ...phase,
        milestones: (phase.milestones || []).map((m, mIdx) => ({
          ...m,
          id: cleanString(m.id, 40) || `phase-${pIdx + 1}-m-${mIdx + 1}-${Date.now()}`,
          completed: false,
        })),
      })),
    };

    res.json({ roadmap: normalized });
  } catch (err) {
    handleGeminiError(res, err, 'Failed to generate personalized roadmap.');
  }
});

// 3. Skill Development & Daily Schedule
app.post('/api/career/skills', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const profile = sanitizeProfile(req.body?.profile);
  const targetCareer = cleanString(req.body?.targetCareer, 140);
  const hoursRaw = Number(req.body?.hoursPerDay);
  const hoursPerDay = Number.isFinite(hoursRaw)
    ? Math.min(Math.max(hoursRaw, 0.5), 10)
    : profile?.hoursPerDay ?? 2;

  if (!profile || !targetCareer) {
    res.status(400).json({ error: 'Target career and student profile are required.' });
    return;
  }

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Perform a skill gap analysis for a college student pursuing "${targetCareer}".
Current skills: ${profile.currentSkills.join(', ') || 'None listed'}
Education: ${profile.education} (${profile.major})
Daily study budget: ${hoursPerDay} hours per day.

Identify:
1. Which of their current skills directly transfer to "${targetCareer}".
2. 4 to 5 critical missing skills ranked by priority ("High", "Medium", or "Foundational"), with specific learning topics and real, reputable platforms (e.g., Official Docs, freeCodeCamp, MIT OCW, MDN, Kaggle, Fast.ai — do not invent fake URLs).
3. A realistic daily learning schedule totaling roughly ${Math.round(hoursPerDay * 60)} minutes per day split into focused blocks suitable for a college student's schedule.`,
        config: {
          systemInstruction:
            'You are a technical skills coach for university students. Keep recommendations accurate, practical, and balanced around college classes.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              targetCareer: { type: Type.STRING },
              existingMatchedSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              missingSkills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    priority: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                    recommendedResources: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          platform: { type: Type.STRING },
                          format: { type: Type.STRING },
                        },
                        required: ['name', 'platform', 'format'],
                      },
                    },
                    estimatedWeeks: { type: Type.INTEGER },
                  },
                  required: [
                    'skill',
                    'priority',
                    'reason',
                    'topics',
                    'recommendedResources',
                    'estimatedWeeks',
                  ],
                },
              },
              dailySchedule: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timeSlot: { type: Type.STRING },
                    activity: { type: Type.STRING },
                    focusArea: { type: Type.STRING },
                    durationMinutes: { type: Type.INTEGER },
                  },
                  required: ['timeSlot', 'activity', 'focusArea', 'durationMinutes'],
                },
              },
              studyTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'targetCareer',
              'existingMatchedSkills',
              'missingSkills',
              'dailySchedule',
              'studyTips',
            ],
          },
        },
      })
    );

    const parsed = parseJsonSafe<Record<string, unknown> | null>(response.text, null);
    if (!parsed) {
      res.status(502).json({ error: 'Unable to parse skill plan response. Please retry.' });
      return;
    }

    res.json({ plan: parsed });
  } catch (err) {
    handleGeminiError(res, err, 'Failed to generate skill development plan.');
  }
});

// 4. AI Project Generator
app.post('/api/career/projects', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const profile = sanitizeProfile(req.body?.profile);
  const targetCareer = cleanString(req.body?.targetCareer, 140);
  const difficulty = cleanString(req.body?.difficulty, 40) || 'Intermediate';

  if (!profile || !targetCareer) {
    res.status(400).json({ error: 'Target career and student profile are required.' });
    return;
  }

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate 3 practical, resume-worthy portfolio project ideas at the "${difficulty}" level for a college student aiming to become a "${targetCareer}".
Build on their existing skills (${profile.currentSkills.join(', ') || 'foundational coding'}) while stretching them toward real industry workflows.
For each project include:
- Clear problem statement & description
- Concrete tech stack
- Brief architecture overview
- 4 to 5 ordered development steps
- Specific GitHub portfolio guidance (kebab-case repo name, essential README sections, clean commit milestones, and a portfolio presentation tip).`,
        config: {
          systemInstruction:
            'You are a senior engineering mentor helping college students build standout GitHub portfolios instead of generic todo apps.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                    problemStatement: { type: Type.STRING },
                    description: { type: Type.STRING },
                    techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                    architectureSummary: { type: Type.STRING },
                    developmentSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    githubGuidance: {
                      type: Type.OBJECT,
                      properties: {
                        suggestedRepoName: { type: Type.STRING },
                        readmeSections: { type: Type.ARRAY, items: { type: Type.STRING } },
                        commitMilestones: { type: Type.ARRAY, items: { type: Type.STRING } },
                        portfolioTip: { type: Type.STRING },
                      },
                      required: [
                        'suggestedRepoName',
                        'readmeSections',
                        'commitMilestones',
                        'portfolioTip',
                      ],
                    },
                  },
                  required: [
                    'id',
                    'title',
                    'difficulty',
                    'problemStatement',
                    'description',
                    'techStack',
                    'architectureSummary',
                    'developmentSteps',
                    'githubGuidance',
                  ],
                },
              },
            },
            required: ['projects'],
          },
        },
      })
    );

    const parsed = parseJsonSafe<{ projects: Array<Record<string, unknown>> }>(response.text, {
      projects: [],
    });

    if (!parsed.projects.length) {
      res.status(502).json({ error: 'Could not generate project ideas. Please try again.' });
      return;
    }

    const projects = parsed.projects.map((proj, idx) => ({
      ...proj,
      id: cleanString(proj.id, 50) || `project-${idx + 1}-${Date.now()}`,
      difficulty: ['Beginner', 'Intermediate', 'Capstone'].includes(String(proj.difficulty))
        ? proj.difficulty
        : difficulty,
      completedSteps: [],
    }));

    res.json({ projects });
  } catch (err) {
    handleGeminiError(res, err, 'Failed to generate portfolio projects.');
  }
});

// 5. Verified Opportunity Finder (Google Search Grounding — NEVER invents listings or deadlines)
app.post('/api/opportunities/search', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const profile = sanitizeProfile(req.body?.profile);
  const targetCareer = cleanString(req.body?.targetCareer, 140) || 'Software Engineering & AI';
  const category = (cleanString(req.body?.category, 40) || 'All') as OpportunityCategory;
  const keyword = cleanString(req.body?.keyword, 120);

  if (!profile) {
    res.status(400).json({ error: 'Student profile context is required to search opportunities.' });
    return;
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const categoryInstruction =
    category === 'All'
      ? 'hackathons, student internships, scholarships, and technical workshops'
      : category.toLowerCase();

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Use Google Search to find real, verified ${categoryInstruction} relevant for a college student (${profile.education}, ${profile.major}, interests: ${profile.interests.join(', ')}) targeting "${targetCareer}"${
          keyword ? ` with focus on "${keyword}"` : ''
        }. Today's date is ${todayStr}.

STRICT ACCURACY RULES:
1. ONLY include opportunities that directly appear in your Google Search results.
2. NEVER invent, guess, or fabricate an opportunity name, organization, deadline, or URL.
3. If an application deadline is not explicitly stated in the search results, set "deadline" to "Check official page for current deadline" and "deadlineVerified" to false. Only set "deadlineVerified" to true when the exact date/month is explicitly verified in search results.
4. For each item, include the exact source domain or publication name you read it from in "sourceName".
5. Return ONLY a JSON block wrapped in \`\`\`json ... \`\`\` matching:
{
  "querySummary": "Brief 1-sentence summary of what was found in live search",
  "opportunities": [
    {
      "title": "Official program or event name",
      "organization": "Host organization",
      "category": "Hackathons" | "Internships" | "Scholarships" | "Workshops",
      "eligibility": "Verified eligibility notes from search",
      "deadline": "Verified date or 'Check official page for current deadline'",
      "deadlineVerified": true | false,
      "summary": "1-2 sentence factual overview",
      "sourceName": "Exact domain or title of source"
    }
  ]
}`,
        config: {
          tools: [{ googleSearch: {} }],
          systemInstruction:
            'You are a strict research verifier. You never hallucinate events, internships, scholarships, or deadlines. Every listing must be grounded in Google Search results.',
        },
      })
    );

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources: Array<{ title: string; uri: string }> = [];
    const seenUris = new Set<string>();

    for (const chunk of chunks) {
      const web = (chunk as { web?: { uri?: string; title?: string } })?.web;
      if (web?.uri && /^https?:\/\//i.test(web.uri) && !seenUris.has(web.uri)) {
        seenUris.add(web.uri);
        sources.push({
          title: cleanString(web.title, 160) || web.uri,
          uri: web.uri,
        });
      }
    }

    const parsed = parseJsonSafe<{
      querySummary?: string;
      opportunities?: Array<Record<string, unknown>>;
    } | null>(response.text, null);

    const opportunities = (parsed?.opportunities ?? [])
      .filter((item) => item && typeof item.title === 'string' && item.title.trim())
      .map((item) => {
        const sourceHint = cleanString(item.sourceName, 120).toLowerCase();
        const titleHint = cleanString(item.title, 120).toLowerCase();
        const matchedSource = sources.find(
          (s) =>
            (sourceHint &&
              (s.title.toLowerCase().includes(sourceHint) ||
                s.uri.toLowerCase().includes(sourceHint))) ||
            s.title
              .toLowerCase()
              .split(/\s+/)
              .some((w) => w.length > 4 && titleHint.includes(w))
        );

        const rawCategory = cleanString(item.category, 40);
        const validCategory = ['Hackathons', 'Internships', 'Scholarships', 'Workshops'].includes(
          rawCategory
        )
          ? rawCategory
          : category !== 'All'
            ? category
            : 'Hackathons';

        return {
          title: cleanString(item.title, 160),
          organization: cleanString(item.organization, 120) || 'Verified Organization',
          category: validCategory,
          eligibility:
            cleanString(item.eligibility, 240) || 'See official listing for eligibility details',
          deadline:
            cleanString(item.deadline, 120) || 'Check official page for current deadline',
          deadlineVerified: Boolean(item.deadlineVerified),
          summary: cleanString(item.summary, 360),
          sourceName: cleanString(item.sourceName, 120) || matchedSource?.title || 'Web Search',
          verifiedUrl: matchedSource?.uri,
        };
      });

    res.json({
      querySummary:
        cleanString(parsed?.querySummary, 300) ||
        `Live web search completed across ${sources.length} verified sources.`,
      opportunities,
      rawNotes: opportunities.length === 0 ? cleanString(response.text, 2500) : undefined,
      sources,
      searchedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleGeminiError(res, err, 'Failed to search verified opportunities.');
  }
});

// 6. AI Resume Builder & Profile Optimizer
app.post('/api/resume/review', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const resume = req.body?.resumeData as ResumeData | undefined;
  const targetCareer = cleanString(req.body?.targetCareer, 140);

  if (!resume || !resume.fullName || !targetCareer) {
    res.status(400).json({ error: 'Resume details and a target career role are required.' });
    return;
  }

  const allBullets = [
    ...(resume.experiences || []).flatMap((e) => e.bullets || []),
    ...(resume.projects || []).flatMap((p) => p.bullets || []),
  ]
    .map((b) => cleanString(b, 300))
    .filter(Boolean)
    .slice(0, 12);

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Review this college student's resume targeting "${targetCareer}".
Provide:
1. A crisp, ATS-friendly 2-sentence tailored professional summary.
2. Up to 4 concrete bullet-point rewrites using strong action verbs and measurable impact placeholders (without inventing fake numbers—use "[X%]" or "[N users]" placeholders if metrics aren't supplied).
3. Up to 8 high-value missing keywords/skills relevant to "${targetCareer}" that are not yet emphasized.
4. 3 high-impact profile/GitHub/LinkedIn suggestions to elevate their candidacy.
5. A 4-point resume readiness checklist.

Resume Data:
- Education: ${cleanString(resume.educationLine, 200)} (${cleanString(resume.graduationLine, 120)})
- Current Summary: ${cleanString(resume.summary, 600)}
- Listed Skills: ${(resume.skillsList || []).join(', ')}
- Current Bullets:
${allBullets.map((b) => `  * ${b}`).join('\n') || '  * (No bullets provided yet)'}`,
        config: {
          systemInstruction:
            'You are a university technical recruiter and career coach. Never fabricate fake achievements; improve phrasing and highlight measurable impact opportunities clearly.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tailoredSummary: { type: Type.STRING },
              bulletImprovements: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    improved: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                  },
                  required: ['original', 'improved', 'rationale'],
                },
              },
              missingKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              profileSuggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    area: { type: Type.STRING },
                    recommendation: { type: Type.STRING },
                    impact: { type: Type.STRING },
                  },
                  required: ['area', 'recommendation', 'impact'],
                },
              },
              checklist: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    passed: { type: Type.BOOLEAN },
                    note: { type: Type.STRING },
                  },
                  required: ['label', 'passed', 'note'],
                },
              },
            },
            required: [
              'tailoredSummary',
              'bulletImprovements',
              'missingKeywords',
              'profileSuggestions',
              'checklist',
            ],
          },
        },
      })
    );

    const parsed = parseJsonSafe<Record<string, unknown> | null>(response.text, null);
    if (!parsed) {
      res.status(502).json({ error: 'Unable to parse resume review. Please try again.' });
      return;
    }

    res.json({ review: parsed });
  } catch (err) {
    handleGeminiError(res, err, 'Failed to generate resume suggestions.');
  }
});

// 7. Session-Aware AI Career Assistant
app.post('/api/assistant/chat', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }

  const profile = sanitizeProfile(req.body?.profile);
  const targetCareer = cleanString(req.body?.targetCareer, 140) || 'Not yet selected';
  const rawMessages: unknown[] = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const roadmapProgress = req.body?.roadmapProgress as
    | { completed?: number; total?: number }
    | undefined;
  const missingSkills = cleanStringArray(req.body?.missingSkills, 15, 80);

  const messages: ChatMessage[] = rawMessages
    .filter(
      (m: unknown): m is ChatMessage =>
        Boolean(m) &&
        typeof m === 'object' &&
        ((m as ChatMessage).role === 'user' || (m as ChatMessage).role === 'model') &&
        typeof (m as ChatMessage).content === 'string' &&
        (m as ChatMessage).content.trim().length > 0
    )
    .slice(-16)
    .map((m: ChatMessage) => ({
      id: cleanString(m.id, 40) || 'msg',
      role: m.role,
      content: cleanString(m.content, 2500),
      timestamp: cleanString(m.timestamp, 40),
    }));

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    res.status(400).json({ error: 'Please enter a message for your AI Career Assistant.' });
    return;
  }

  const systemInstruction = `You are SkillBridge AI, the student's personal AI Career Companion inside CareerOS.
Remember and actively reference the student's live session context in your answers:
- Student Name: ${profile?.name || 'Student'}
- Education: ${profile?.education || 'College Student'} (${profile?.major || 'General'}, ${profile?.year || ''})
- Interests: ${profile?.interests.join(', ') || 'Not specified'}
- Strengths: ${profile?.strengths.join(', ') || 'Not specified'}
- Current Skills: ${profile?.currentSkills.join(', ') || 'Foundational'}
- Target Career: ${targetCareer}
- Daily Study Availability: ${profile?.hoursPerDay ?? 2} hours/day
- Roadmap Progress: ${roadmapProgress?.completed ?? 0} of ${roadmapProgress?.total ?? 0} milestones completed
- Identified Skill Gaps: ${missingSkills.join(', ') || 'None flagged yet'}

Guidelines:
- Give concrete, personalized advice tailored to college students.
- When asked for a weekly action plan, provide a clear Day-by-Day (Mon–Sun) schedule respecting their ${profile?.hoursPerDay ?? 2} hours/day availability and tying directly to their missing skills and roadmap.
- Never invent fake job/hackathon deadlines or URLs; if they ask for live listings, suggest using the Opportunity Finder tab which performs live web-grounded search.
- Format responses cleanly with concise headings and bullet points.`;

  try {
    const contents = messages.map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    }));

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'No response generated. Please try sending again.' });
      return;
    }

    res.json({ reply });
  } catch (err) {
    handleGeminiError(res, err, 'Failed to reach AI Career Assistant. Please try again.');
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillBridge AI CareerOS running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SkillBridge AI server:', err);
  process.exit(1);
});
