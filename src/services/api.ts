import type {
  CareerRecommendation,
  CareerRoadmap,
  ChatMessage,
  OpportunityCategory,
  OpportunitySearchResult,
  ProjectIdea,
  ResumeData,
  ResumeReviewResult,
  SkillDevelopmentPlan,
  StudentProfile,
} from '../types/career';

async function postJson<TResponse>(url: string, body: unknown): Promise<TResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string } & TResponse;

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data;
}

export async function fetchCareerGuidance(
  profile: StudentProfile
): Promise<CareerRecommendation[]> {
  const data = await postJson<{ recommendations: CareerRecommendation[] }>(
    '/api/career/guidance',
    { profile }
  );
  return data.recommendations;
}

export async function fetchPersonalizedRoadmap(
  profile: StudentProfile,
  targetCareer: string,
  timeframeMonths: number
): Promise<CareerRoadmap> {
  const data = await postJson<{ roadmap: CareerRoadmap }>('/api/career/roadmap', {
    profile,
    targetCareer,
    timeframeMonths,
  });
  return data.roadmap;
}

export async function fetchSkillPlan(
  profile: StudentProfile,
  targetCareer: string,
  hoursPerDay: number
): Promise<SkillDevelopmentPlan> {
  const data = await postJson<{ plan: SkillDevelopmentPlan }>('/api/career/skills', {
    profile,
    targetCareer,
    hoursPerDay,
  });
  return data.plan;
}

export async function fetchProjectIdeas(
  profile: StudentProfile,
  targetCareer: string,
  difficulty: 'Beginner' | 'Intermediate' | 'Capstone'
): Promise<ProjectIdea[]> {
  const data = await postJson<{ projects: ProjectIdea[] }>('/api/career/projects', {
    profile,
    targetCareer,
    difficulty,
  });
  return data.projects;
}

export async function searchVerifiedOpportunities(
  profile: StudentProfile,
  targetCareer: string,
  category: OpportunityCategory,
  keyword: string
): Promise<OpportunitySearchResult> {
  return postJson<OpportunitySearchResult>('/api/opportunities/search', {
    profile,
    targetCareer,
    category,
    keyword,
  });
}

export async function fetchResumeReview(
  resumeData: ResumeData,
  targetCareer: string
): Promise<ResumeReviewResult> {
  const data = await postJson<{ review: ResumeReviewResult }>('/api/resume/review', {
    resumeData,
    targetCareer,
  });
  return data.review;
}

export async function sendAssistantMessage(params: {
  messages: ChatMessage[];
  profile: StudentProfile;
  targetCareer: string;
  roadmapProgress: { completed: number; total: number };
  missingSkills: string[];
}): Promise<string> {
  const data = await postJson<{ reply: string }>('/api/assistant/chat', params);
  return data.reply;
}

export function isSafeHttpUrl(rawUrl: string | undefined): boolean {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
