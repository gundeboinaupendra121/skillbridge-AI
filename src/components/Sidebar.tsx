import {
  BookOpenCheck,
  BriefcaseBusiness,
  Compass,
  FileText,
  FolderGit2,
  LayoutDashboard,
  Map,
  MessageSquareText,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { NavSection, StudentProfile } from '../types/career';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  profile: StudentProfile;
  targetCareer: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'guidance', label: 'Career Guidance', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'skills', label: 'Skill Development', icon: BookOpenCheck },
  { id: 'projects', label: 'Project Generator', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunities', icon: BriefcaseBusiness },
  { id: 'resume', label: 'Resume Builder', icon: FileText },
  { id: 'assistant', label: 'Career Assistant', icon: MessageSquareText },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  profile,
  targetCareer,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = profile.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const content = (
    <div className="flex h-full flex-col bg-navy-950 text-slate-100 border-r border-navy-800">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-navy-800/80">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white font-display font-bold text-sm">
              SB
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
              SkillBridge AI
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-400 truncate">
            Your Personal AI Career Companion.
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Active Target Track */}
      <div className="px-5 py-3.5 border-b border-navy-800/70 bg-navy-900/50">
        <p className="text-[11px] font-medium text-violet-300">Active Target Track</p>
        <p className="mt-0.5 text-sm font-semibold text-white truncate">{targetCareer}</p>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-violet-400 ${
                isActive
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-navy-800/80'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Student Profile Footer */}
      <div className="p-4 border-t border-navy-800 bg-navy-900/40">
        <div className="flex items-center gap-3">
          {profile.avatarUrl && !imgError ? (
            <img
              src={profile.avatarUrl}
              alt={`${profile.name} profile portrait`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-10 w-10 rounded-lg object-cover shrink-0 border border-navy-700"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-violet-200 font-display font-semibold text-sm border border-navy-700">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{profile.name}</p>
            <p className="text-xs text-slate-400 truncate">
              {profile.major} · {profile.year}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full">{content}</aside>
        </div>
      )}
    </>
  );
}
