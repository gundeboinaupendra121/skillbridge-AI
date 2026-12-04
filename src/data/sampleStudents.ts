import type {
  CareerRecommendation,
  CareerRoadmap,
  ChatMessage,
  ProjectIdea,
  ResumeData,
  SkillDevelopmentPlan,
  StudentProfile,
} from '../types/career';

export const SAMPLE_PROFILES: StudentProfile[] = [
  {
    id: 'alex-rivera',
    name: 'Alex Rivera',
    avatarUrl: '/src/assets/images/student_avatar_alex_1796375578211.jpg',
    education: 'B.S. in Computer Science (Junior)',
    major: 'Computer Science & Applied Math',
    year: 'Junior (Class of 2028)',
    gpa: '3.78 / 4.00',
    location: 'Austin, TX',
    interests: [
      'Full-Stack Web Apps',
      'Applied AI Systems',
      'Developer Productivity',
      'Hackathons',
    ],
    strengths: [
      'Rapid prototyping',
      'Analytical debugging',
      'Team collaboration',
      'Technical writing',
    ],
    currentSkills: [
      'TypeScript',
      'React',
      'Python',
      'Git & GitHub',
      'SQL',
      'REST APIs',
    ],
    careerGoals:
      'Secure a Summer 2027 Software Engineering or AI Product Engineering internship and launch 2 production-grade portfolio projects.',
    hoursPerDay: 2.5,
  },
  {
    id: 'priya-nair',
    name: 'Priya Nair',
    education: 'B.S. in Data Science & Cognitive Design (Sophomore)',
    major: 'Data Science',
    year: 'Sophomore (Class of 2029)',
    gpa: '3.85 / 4.00',
    location: 'Seattle, WA',
    interests: [
      'Machine Learning',
      'Data Visualization',
      'Healthcare Analytics',
      'Human-Centered AI',
    ],
    strengths: [
      'Statistical modeling',
      'Visual storytelling',
      'Structured research',
      'Public speaking',
    ],
    currentSkills: [
      'Python',
      'Pandas',
      'SQL',
      'Figma',
      'Jupyter Notebooks',
      'Statistics',
    ],
    careerGoals:
      'Transition from academic data coursework into an entry-level Machine Learning Engineer or Data Product Analyst internship.',
    hoursPerDay: 2,
  },
];

export const INITIAL_RECOMMENDATIONS: CareerRecommendation[] = [
  {
    title: 'AI Product Engineer',
    fitSummary:
      'Combines your React/TypeScript frontend fluency with Python and applied AI APIs to ship user-facing intelligent software.',
    whyItMatches:
      'Your rapid prototyping strength and existing full-stack foundation map directly to teams building real-world LLM workflows, interactive copilots, and evaluation tooling.',
    keyRoles: [
      'AI Application Engineer',
      'Full-Stack Product Engineer',
      'Solutions Engineer',
    ],
    coreSkillsNeeded: [
      'TypeScript & Node.js',
      'Prompt & Context Engineering',
      'Evaluation & Testing',
      'System Design',
    ],
    growthOutlook: 'High demand across product startups and cloud engineering teams',
    entryCompensation: '$95k–$130k base (internships: $40–$55/hr)',
    firstStep:
      'Build one end-to-end full-stack AI app with server-side API validation and publish a clear architecture README.',
  },
  {
    title: 'Full-Stack Software Engineer',
    fitSummary:
      'Focuses on designing reliable web platforms, APIs, and scalable data models from database to browser.',
    whyItMatches:
      'You already know React, TypeScript, SQL, and REST APIs—deepening backend architecture and automated testing will make you internship-ready quickly.',
    keyRoles: [
      'Software Development Engineer',
      'Platform Engineer',
      'Frontend Infrastructure Engineer',
    ],
    coreSkillsNeeded: [
      'Node.js / Express',
      'PostgreSQL & Indexing',
      'Automated Testing (Vitest/Playwright)',
      'Cloud Deployment & CI/CD',
    ],
    growthOutlook: 'Broadest volume of university internship and new-grad openings',
    entryCompensation: '$90k–$125k base (internships: $35–$52/hr)',
    firstStep:
      'Add integration tests and clean CI workflows to your strongest existing web repository.',
  },
  {
    title: 'Developer Experience (DevEx) Engineer',
    fitSummary:
      'Builds SDKs, CLI tools, documentation portals, and workflow automation for other software engineers.',
    whyItMatches:
      'Your combination of technical writing, analytical debugging, and developer productivity interest is rare among undergraduates and prized on platform teams.',
    keyRoles: [
      'Developer Relations Engineer',
      'SDK / Tooling Engineer',
      'Internal Tools Engineer',
    ],
    coreSkillsNeeded: [
      'TypeScript AST / CLI Tooling',
      'API Design & OpenAPI',
      'Technical Documentation',
      'Open-Source Maintainer Workflows',
    ],
    growthOutlook: 'Growing niche across API-first SaaS and AI infrastructure companies',
    entryCompensation: '$92k–$125k base',
    firstStep:
      'Publish a small developer CLI or open-source starter template with thorough documentation and examples.',
  },
];

export const INITIAL_ROADMAP: CareerRoadmap = {
  targetCareer: 'AI Product Engineer',
  timeframeMonths: 3,
  summary:
    'A focused 12-week bridge from college coursework to internship-ready AI Product Engineering mastery.',
  phases: [
    {
      monthLabel: 'Month 1',
      theme: 'Backend Foundations & Type-Safe Architecture',
      objective:
        'Move beyond frontend prototypes to full-stack Node/Express services, strict validation, and persistent data modeling.',
      milestones: [
        {
          id: 'm1-w1',
          weekLabel: 'Week 1',
          title: 'Server-Side API Design & Input Validation',
          description:
            'Build an Express + TypeScript backend with structured JSON schemas, rate-safe retries, and clean error propagation.',
          deliverable: 'Reusable TypeScript REST API starter repo',
          estimatedHours: 10,
          skillsFocused: ['Node.js', 'Express', 'Schema Validation'],
          completed: true,
        },
        {
          id: 'm1-w2',
          weekLabel: 'Week 2',
          title: 'Relational Data Modeling & Query Optimization',
          description:
            'Design normalized tables, write parameterized queries, and practice indexing for common user dashboard lookups.',
          deliverable: 'Documented database schema & seed script',
          estimatedHours: 12,
          skillsFocused: ['SQL', 'Data Modeling'],
          completed: true,
        },
        {
          id: 'm1-w3',
          weekLabel: 'Week 3',
          title: 'Structured AI Outputs & Grounding Workflows',
          description:
            'Implement server-side Gemini structured JSON schemas and tool grounding without exposing credentials client-side.',
          deliverable: 'Working structured recommendation endpoint',
          estimatedHours: 12,
          skillsFocused: ['Gemini API', 'JSON Schemas'],
          completed: false,
        },
        {
          id: 'm1-w4',
          weekLabel: 'Week 4',
          title: 'Automated Testing & CI Pipeline',
          description:
            'Add unit tests for core business logic and configure GitHub Actions to run typechecks and builds on every push.',
          deliverable: 'Green CI badge on GitHub repository',
          estimatedHours: 10,
          skillsFocused: ['Testing', 'CI/CD'],
          completed: false,
        },
      ],
    },
    {
      monthLabel: 'Month 2',
      theme: 'Portfolio Capstone & System Reliability',
      objective:
        'Ship one flagship full-stack application with measurable performance, clean UI states, and observability.',
      milestones: [
        {
          id: 'm2-w5',
          weekLabel: 'Week 5–6',
          title: 'Build Flagship Full-Stack AI Project',
          description:
            'Architect and build an interactive productivity or career tool with streaming responses and persistent user state.',
          deliverable: 'Deployed live demo URL',
          estimatedHours: 22,
          skillsFocused: ['System Design', 'Streaming APIs', 'React'],
          completed: false,
        },
        {
          id: 'm2-w7',
          weekLabel: 'Week 7–8',
          title: 'Evaluation Harness & Case Study Writeup',
          description:
            'Test edge cases, measure latency, and write an engineering case study detailing trade-offs in your GitHub README.',
          deliverable: 'Engineering case study & architecture diagram',
          estimatedHours: 14,
          skillsFocused: ['AI Evaluation', 'Technical Writing'],
          completed: false,
        },
      ],
    },
    {
      monthLabel: 'Month 3',
      theme: 'Technical Interviews & Internship Applications',
      objective:
        'Convert your portfolio into interviews through targeted resume tailoring, DSA fluency, and hackathon demos.',
      milestones: [
        {
          id: 'm3-w9',
          weekLabel: 'Week 9–10',
          title: 'Resume Optimization & Mock System Interviews',
          description:
            'Quantify project outcomes on a 1-page resume and complete 6 timed coding + architecture walkthrough sessions.',
          deliverable: '1-page ATS-verified resume PDF',
          estimatedHours: 16,
          skillsFocused: ['DSA', 'Behavioral Storytelling'],
          completed: false,
        },
        {
          id: 'm3-w11',
          weekLabel: 'Week 11–12',
          title: 'Hackathon Demo & Targeted Outreach',
          description:
            'Ship a weekend hackathon entry, publish your demo video, and submit tailored applications to top engineering teams.',
          deliverable: '20 tailored applications & hackathon submission',
          estimatedHours: 18,
          skillsFocused: ['Product Pitching', 'Networking'],
          completed: false,
        },
      ],
    },
  ],
};

export const INITIAL_SKILL_PLAN: SkillDevelopmentPlan = {
  targetCareer: 'AI Product Engineer',
  existingMatchedSkills: ['TypeScript', 'React', 'Python', 'SQL', 'REST APIs', 'Git & GitHub'],
  missingSkills: [
    {
      skill: 'Node.js & Express Architecture',
      priority: 'High',
      reason:
        'Essential for keeping API keys server-side, enforcing validation, and orchestrating AI calls securely.',
      topics: [
        'Express middleware & error boundaries',
        'Request schema validation',
        'Streaming responses & timeouts',
      ],
      recommendedResources: [
        {
          name: 'Express.js Production Best Practices',
          platform: 'Express Official Docs',
          format: 'Documentation',
        },
        {
          name: 'Node.js TypeScript Backend Patterns',
          platform: 'roadmap.sh / Node Docs',
          format: 'Interactive Guide',
        },
      ],
      estimatedWeeks: 2,
    },
    {
      skill: 'Structured AI Engineering & Grounding',
      priority: 'High',
      reason:
        'Product teams rely on deterministic JSON schemas, search grounding, and graceful error handling rather than raw prompts.',
      topics: [
        'Response JSON schemas',
        'Google Search grounding & citations',
        'Prompt evaluation & edge-case handling',
      ],
      recommendedResources: [
        {
          name: 'Google AI for Developers — Gemini API Docs',
          platform: 'ai.google.dev',
          format: 'Official Docs & Cookbooks',
        },
        {
          name: 'Full-Stack LLM Engineering Guide',
          platform: 'DeepLearning.AI',
          format: 'Short Course',
        },
      ],
      estimatedWeeks: 2,
    },
    {
      skill: 'Automated Testing & CI/CD',
      priority: 'Medium',
      reason:
        'Demonstrates production engineering maturity during internship code reviews and portfolio inspections.',
      topics: [
        'Unit & integration testing with Vitest',
        'GitHub Actions lint/build checks',
        'Playwright end-to-end smoke tests',
      ],
      recommendedResources: [
        {
          name: 'Testing JavaScript & TypeScript Apps',
          platform: 'Vitest Docs',
          format: 'Documentation',
        },
      ],
      estimatedWeeks: 2,
    },
    {
      skill: 'System Design Fundamentals',
      priority: 'Foundational',
      reason:
        'Helps you articulate caching, rate limiting, and latency trade-offs in technical interviews.',
      topics: [
        'Caching & rate limiting',
        'Database indexing',
        'API pagination & idempotency',
      ],
      recommendedResources: [
        {
          name: 'System Design Primer',
          platform: 'GitHub Open Source',
          format: 'Curated Guide',
        },
      ],
      estimatedWeeks: 3,
    },
  ],
  dailySchedule: [
    {
      timeSlot: '08:30 – 09:15',
      activity: 'Focused Concept Study',
      focusArea: 'Read backend architecture docs or system design notes before classes',
      durationMinutes: 45,
    },
    {
      timeSlot: '16:30 – 17:45',
      activity: 'Hands-On Build Block',
      focusArea: 'Implement features, API routes, and tests on your portfolio project',
      durationMinutes: 75,
    },
    {
      timeSlot: '20:00 – 20:30',
      activity: 'Problem Solving & Git Commit',
      focusArea: 'Solve 1 algorithmic problem and push clean daily progress notes',
      durationMinutes: 30,
    },
  ],
  studyTips: [
    'Pair every hour of tutorials with two hours of building inside your own repository.',
    'Write concise engineering notes in your project README after finishing each milestone.',
  ],
};

export const INITIAL_PROJECTS: ProjectIdea[] = [
  {
    id: 'proj-code-review-copilot',
    title: 'PR-Lens: Grounded Pull Request Readiness Analyzer',
    difficulty: 'Intermediate',
    problemStatement:
      'Student hackathon teams often merge broken or undocumented pull requests under deadline pressure.',
    description:
      'A web workspace where developers paste a PR diff or module summary and receive structured security, edge-case, and test-coverage checklists powered by server-side Gemini JSON schemas.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Express', 'Gemini API'],
    architectureSummary:
      'React frontend sends diff text to a validated Express endpoint, which enforces payload limits and calls Gemini with a strict responseSchema for actionable review categories.',
    developmentSteps: [
      'Scaffold Express API route with payload size validation and clean error responses',
      'Design structured JSON schema for security, performance, and readability checks',
      'Build diff-paste workspace with filterable severity breakdown and copy-to-Markdown export',
      'Add unit tests for parser edge cases and deploy with environment variable configuration',
    ],
    completedSteps: [0],
    githubGuidance: {
      suggestedRepoName: 'pr-lens-review-assistant',
      readmeSections: [
        'Problem & Motivation (with 30-second GIF demo)',
        'System Architecture Diagram (Client -> Express -> Gemini)',
        'Local Setup & Environment Variables (.env.example)',
        'Design Trade-offs & Future Roadmap',
      ],
      commitMilestones: [
        'feat: initialize Express + Vite TypeScript workspace',
        'feat: add validated /api/analyze-diff endpoint with structured schema',
        'feat: build interactive checklist UI and Markdown export',
        'test: add API validation and schema parser tests',
      ],
      portfolioTip:
        'Pin this repository on GitHub and include a 45-second walkthrough Loom/GIF at the top of the README.',
    },
  },
  {
    id: 'proj-campus-study-planner',
    title: 'SyllabusSync: Adaptive Exam & Lab Sprint Planner',
    difficulty: 'Beginner',
    problemStatement:
      'College students struggle to balance overlapping midterms, lab assignments, and internship prep.',
    description:
      'A calendar-aware study planner that converts syllabus dates and confidence ratings into balanced daily study blocks with progress analytics.',
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'SQLite / Express'],
    architectureSummary:
      'Client manages course modules and confidence ratings; backend computes spaced-repetition intervals and returns weekly workload charts.',
    developmentSteps: [
      'Create course and assignment data models with due-date validation',
      'Implement weighted urgency scoring algorithm for upcoming exams',
      'Build responsive weekly workload bar chart and interactive completion toggles',
      'Export weekly schedule as an .ics calendar file',
    ],
    completedSteps: [],
    githubGuidance: {
      suggestedRepoName: 'syllabussync-study-os',
      readmeSections: [
        'Screenshots & Key Features',
        'Scheduling Algorithm Explanation',
        'Tech Stack & Project Structure',
      ],
      commitMilestones: [
        'feat: create course & deadline intake form',
        'feat: implement urgency-weighted schedule generator',
        'feat: add .ics calendar export',
      ],
      portfolioTip:
        'Highlight the scheduling algorithm math and include sample semester JSON data for instant reviewers to test.',
    },
  },
];

export const INITIAL_RESUME: ResumeData = {
  fullName: 'Alex Rivera',
  email: 'alex.rivera@utexas-example.edu',
  phone: '(512) 555-0194',
  location: 'Austin, TX',
  github: 'github.com/alexrivera-dev',
  linkedin: 'linkedin.com/in/alexrivera-cs',
  summary:
    'Computer Science junior focused on building reliable TypeScript/React web applications and applied AI developer workflows. Seeking a Summer 2027 Software Engineering internship.',
  educationLine: 'The University of Texas at Austin — B.S. in Computer Science',
  graduationLine: 'Expected May 2028 · GPA: 3.78 / 4.00',
  relevantCoursework:
    'Data Structures & Algorithms, Computer Systems, Databases, Software Engineering, Linear Algebra',
  skillsList: [
    'TypeScript',
    'React',
    'Python',
    'Node.js',
    'SQL',
    'Tailwind CSS',
    'Git & GitHub',
    'REST APIs',
  ],
  experiences: [
    {
      id: 'exp-1',
      role: 'Undergraduate Software Engineering Researcher',
      organization: 'Campus Systems & HCI Lab',
      duration: 'Jan 2026 – Present',
      bullets: [
        'Built an interactive React dashboard for visualizing 12,000+ student learning telemetry rows.',
        'Worked with graduate researchers to fix API bugs and improve page load speed.',
      ],
    },
    {
      id: 'exp-2',
      role: 'CS Teaching Assistant (Data Structures)',
      organization: 'Department of Computer Science',
      duration: 'Aug 2025 – Dec 2025',
      bullets: [
        'Held weekly office hours for 45+ sophomore students debugging C++ and Java assignments.',
        'Graded programming labs and wrote automated test cases.',
      ],
    },
  ],
  projects: [
    {
      id: 'res-proj-1',
      name: 'PR-Lens Code Review Analyzer',
      tech: 'React, TypeScript, Express, Gemini API',
      bullets: [
        'Created a full-stack web app that checks pull request diffs for edge cases.',
        'Added server-side validation and clean error handling.',
      ],
    },
  ],
};

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-welcome',
    role: 'model',
    content:
      "Welcome to SkillBridge AI. I'm synced with your current profile (Alex Rivera · B.S. Computer Science Junior) and your target track (**AI Product Engineer**).\n\nI can help you build a personalized weekly action plan, prioritize missing skills, prep for technical interviews, or refine your project ideas. What would you like to tackle first?",
    timestamp: 'Just now',
  },
];
