import { Menu, MessageSquareText } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CareerAssistantView } from './components/CareerAssistantView';
import { CareerGuidanceView } from './components/CareerGuidanceView';
import { OpportunityFinderView } from './components/OpportunityFinderView';
import { OverviewDashboard } from './components/OverviewDashboard';
import { ProjectGeneratorView } from './components/ProjectGeneratorView';
import { ResumeBuilderView } from './components/ResumeBuilderView';
import { RoadmapView } from './components/RoadmapView';
import { Sidebar } from './components/Sidebar';
import { SkillDevelopmentView } from './components/SkillDevelopmentView';
import {
  INITIAL_CHAT_MESSAGES,
  INITIAL_PROJECTS,
  INITIAL_RECOMMENDATIONS,
  INITIAL_RESUME,
  INITIAL_ROADMAP,
  INITIAL_SKILL_PLAN,
  SAMPLE_PROFILES,
} from './data/sampleStudents';
import type {
  CareerRecommendation,
  CareerRoadmap,
  ChatMessage,
  NavSection,
  ProjectIdea,
  ResumeData,
  SkillDevelopmentPlan,
  StudentProfile,
} from './types/career';

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Overview',
  guidance: 'AI Career Guidance',
  roadmap: 'Personalized Roadmap',
  skills: 'Skill Development',
  projects: 'AI Project Generator',
  opportunities: 'Opportunity Finder',
  resume: 'AI Resume Builder',
  assistant: 'AI Career Assistant',
};

const STORAGE_KEY = 'skillbridge_careeros_state_v1';

interface PersistedState {
  profile: StudentProfile;
  targetCareer: string;
  recommendations: CareerRecommendation[];
  roadmap: CareerRoadmap;
  skillPlan: SkillDevelopmentPlan;
  projects: ProjectIdea[];
  resume: ResumeData;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.profile && parsed.targetCareer && parsed.roadmap && parsed.skillPlan) {
        return {
          profile: parsed.profile,
          targetCareer: parsed.targetCareer,
          recommendations: parsed.recommendations || INITIAL_RECOMMENDATIONS,
          roadmap: parsed.roadmap,
          skillPlan: parsed.skillPlan,
          projects: parsed.projects || INITIAL_PROJECTS,
          resume: parsed.resume || INITIAL_RESUME,
        };
      }
    }
  } catch {
    // Ignore corrupt localStorage and fall back to sample data
  }
  return {
    profile: SAMPLE_PROFILES[0],
    targetCareer: 'AI Product Engineer',
    recommendations: INITIAL_RECOMMENDATIONS,
    roadmap: INITIAL_ROADMAP,
    skillPlan: INITIAL_SKILL_PLAN,
    projects: INITIAL_PROJECTS,
    resume: INITIAL_RESUME,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [profile, setProfile] = useState<StudentProfile>(initial.profile);
  const [targetCareer, setTargetCareer] = useState<string>(initial.targetCareer);
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>(
    initial.recommendations
  );
  const [roadmap, setRoadmap] = useState<CareerRoadmap>(initial.roadmap);
  const [skillPlan, setSkillPlan] = useState<SkillDevelopmentPlan>(initial.skillPlan);
  const [projects, setProjects] = useState<ProjectIdea[]>(initial.projects);
  const [resume, setResume] = useState<ResumeData>(initial.resume);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        profile,
        targetCareer,
        recommendations,
        roadmap,
        skillPlan,
        projects,
        resume,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile, targetCareer, recommendations, roadmap, skillPlan, projects, resume]);

  const handleToggleMilestone = (milestoneId: string) => {
    setRoadmap((prev) => ({
      ...prev,
      phases: prev.phases.map((phase) => ({
        ...phase,
        milestones: phase.milestones.map((m) =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        ),
      })),
    }));
  };

  const handleToggleProjectStep = (projectId: string, stepIndex: number) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const exists = proj.completedSteps.includes(stepIndex);
        return {
          ...proj,
          completedSteps: exists
            ? proj.completedSteps.filter((i) => i !== stepIndex)
            : [...proj.completedSteps, stepIndex],
        };
      })
    );
  };

  const handleMarkSkillLearned = (skillName: string) => {
    setProfile((prev) => {
      if (prev.currentSkills.some((s) => s.toLowerCase() === skillName.toLowerCase())) {
        return prev;
      }
      return { ...prev, currentSkills: [...prev.currentSkills, skillName] };
    });
    setSkillPlan((prev) => ({
      ...prev,
      existingMatchedSkills: prev.existingMatchedSkills.includes(skillName)
        ? prev.existingMatchedSkills
        : [...prev.existingMatchedSkills, skillName],
    }));
  };

  const handleSwitchSampleStudent = (studentId: string) => {
    const found = SAMPLE_PROFILES.find((s) => s.id === studentId);
    if (!found) return;
    setProfile(found);
    if (found.id === 'priya-nair') {
      setTargetCareer('Machine Learning & Data Product Engineer');
    } else {
      setTargetCareer('AI Product Engineer');
      setRoadmap(INITIAL_ROADMAP);
      setSkillPlan(INITIAL_SKILL_PLAN);
      setRecommendations(INITIAL_RECOMMENDATIONS);
      setProjects(INITIAL_PROJECTS);
      setResume(INITIAL_RESUME);
    }
    setChatMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'model',
        content: `Profile switched to **${found.name}** (${found.education}). Ask me for a personalized weekly action plan or head to Career Guidance to generate fresh recommendations.`,
        timestamp: 'Just now',
      },
    ]);
  };

  const allMilestones = roadmap.phases.flatMap((p) => p.milestones);
  const completedMilestones = allMilestones.filter((m) => m.completed).length;

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        profile={profile}
        targetCareer={targetCareer}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-1 rounded-lg text-navy-900 hover:bg-slate-100 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-400 hidden sm:inline">CareerOS</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-display font-bold text-navy-950 truncate">
                {SECTION_TITLES[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="sample-student-select" className="sr-only">
              Switch sample student profile
            </label>
            <select
              id="sample-student-select"
              value={
                SAMPLE_PROFILES.some((s) => s.id === profile.id) ? profile.id : 'alex-rivera'
              }
              onChange={(e) => handleSwitchSampleStudent(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-navy-900 focus:border-violet-600 focus:outline-none"
            >
              {SAMPLE_PROFILES.map((s) => (
                <option key={s.id} value={s.id}>
                  Demo: {s.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setActiveSection('assistant')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 hover:bg-navy-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquareText className="h-3.5 w-3.5 text-violet-300" />
              <span>Ask Career AI</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {activeSection === 'dashboard' && (
            <OverviewDashboard
              profile={profile}
              targetCareer={targetCareer}
              roadmap={roadmap}
              skillPlan={skillPlan}
              projects={projects}
              onToggleMilestone={handleToggleMilestone}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'guidance' && (
            <CareerGuidanceView
              profile={profile}
              onUpdateProfile={setProfile}
              recommendations={recommendations}
              onSetRecommendations={setRecommendations}
              targetCareer={targetCareer}
              onSelectTargetCareer={(career) => setTargetCareer(career)}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'roadmap' && (
            <RoadmapView
              profile={profile}
              targetCareer={targetCareer}
              onChangeTargetCareer={setTargetCareer}
              roadmap={roadmap}
              onSetRoadmap={setRoadmap}
              onToggleMilestone={handleToggleMilestone}
            />
          )}

          {activeSection === 'skills' && (
            <SkillDevelopmentView
              profile={profile}
              targetCareer={targetCareer}
              skillPlan={skillPlan}
              onSetSkillPlan={setSkillPlan}
              onMarkSkillLearned={handleMarkSkillLearned}
              onUpdateHoursPerDay={(hours) =>
                setProfile((prev) => ({ ...prev, hoursPerDay: hours }))
              }
            />
          )}

          {activeSection === 'projects' && (
            <ProjectGeneratorView
              profile={profile}
              targetCareer={targetCareer}
              projects={projects}
              onSetProjects={setProjects}
              onToggleProjectStep={handleToggleProjectStep}
            />
          )}

          {activeSection === 'opportunities' && (
            <OpportunityFinderView profile={profile} targetCareer={targetCareer} />
          )}

          {activeSection === 'resume' && (
            <ResumeBuilderView
              resume={resume}
              onUpdateResume={setResume}
              targetCareer={targetCareer}
            />
          )}

          {activeSection === 'assistant' && (
            <CareerAssistantView
              profile={profile}
              targetCareer={targetCareer}
              roadmapProgress={{
                completed: completedMilestones,
                total: allMilestones.length,
              }}
              missingSkills={skillPlan.missingSkills.map((m) => m.skill)}
              messages={chatMessages}
              onSetMessages={setChatMessages}
              onResetMessages={() => setChatMessages(INITIAL_CHAT_MESSAGES)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
