export type NavSection =
  | 'dashboard'
  | 'guidance'
  | 'roadmap'
  | 'skills'
  | 'projects'
  | 'opportunities'
  | 'resume'
  | 'assistant';

export interface StudentProfile {
  id: string;
  name: string;
  avatarUrl?: string;
  education: string;
  major: string;
  year: string;
  gpa: string;
  location: string;
  interests: string[];
  strengths: string[];
  currentSkills: string[];
  careerGoals: string;
  hoursPerDay: number;
}

export interface CareerRecommendation {
  title: string;
  fitSummary: string;
  whyItMatches: string;
  keyRoles: string[];
  coreSkillsNeeded: string[];
  growthOutlook: string;
  entryCompensation: string;
  firstStep: string;
}

export interface RoadmapMilestone {
  id: string;
  weekLabel: string;
  title: string;
  description: string;
  deliverable: string;
  estimatedHours: number;
  skillsFocused: string[];
  completed: boolean;
}

export interface RoadmapPhase {
  monthLabel: string;
  theme: string;
  objective: string;
  milestones: RoadmapMilestone[];
}

export interface CareerRoadmap {
  targetCareer: string;
  timeframeMonths: number;
  summary: string;
  phases: RoadmapPhase[];
}

export interface SkillGapItem {
  skill: string;
  priority: 'High' | 'Medium' | 'Foundational';
  reason: string;
  topics: string[];
  recommendedResources: {
    name: string;
    platform: string;
    format: string;
  }[];
  estimatedWeeks: number;
}

export interface DailyScheduleBlock {
  timeSlot: string;
  activity: string;
  focusArea: string;
  durationMinutes: number;
}

export interface SkillDevelopmentPlan {
  targetCareer: string;
  existingMatchedSkills: string[];
  missingSkills: SkillGapItem[];
  dailySchedule: DailyScheduleBlock[];
  studyTips: string[];
}

export interface ProjectIdea {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Capstone';
  problemStatement: string;
  description: string;
  techStack: string[];
  architectureSummary: string;
  developmentSteps: string[];
  completedSteps: number[];
  githubGuidance: {
    suggestedRepoName: string;
    readmeSections: string[];
    commitMilestones: string[];
    portfolioTip: string;
  };
}

export type OpportunityCategory =
  | 'All'
  | 'Hackathons'
  | 'Internships'
  | 'Scholarships'
  | 'Workshops';

export interface GroundedSource {
  title: string;
  uri: string;
}

export interface VerifiedOpportunity {
  title: string;
  organization: string;
  category: 'Hackathons' | 'Internships' | 'Scholarships' | 'Workshops';
  eligibility: string;
  deadline: string;
  deadlineVerified: boolean;
  summary: string;
  sourceName: string;
  verifiedUrl?: string;
}

export interface OpportunitySearchResult {
  querySummary: string;
  opportunities: VerifiedOpportunity[];
  rawNotes?: string;
  sources: GroundedSource[];
  searchedAt: string;
}

export interface ResumeExperience {
  id: string;
  role: string;
  organization: string;
  duration: string;
  bullets: string[];
}

export interface ResumeProject {
  id: string;
  name: string;
  tech: string;
  bullets: string[];
}

export interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  summary: string;
  educationLine: string;
  graduationLine: string;
  relevantCoursework: string;
  skillsList: string[];
  experiences: ResumeExperience[];
  projects: ResumeProject[];
}

export interface ResumeReviewResult {
  tailoredSummary: string;
  bulletImprovements: {
    original: string;
    improved: string;
    rationale: string;
  }[];
  missingKeywords: string[];
  profileSuggestions: {
    area: string;
    recommendation: string;
    impact: string;
  }[];
  checklist: {
    label: string;
    passed: boolean;
    note: string;
  }[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}
