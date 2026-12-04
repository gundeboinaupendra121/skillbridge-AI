import { CalendarCheck2, Loader2, MessageSquareText, RotateCcw, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { sendAssistantMessage } from '../services/api';
import type { ChatMessage, StudentProfile } from '../types/career';

interface CareerAssistantViewProps {
  profile: StudentProfile;
  targetCareer: string;
  roadmapProgress: { completed: number; total: number };
  missingSkills: string[];
  messages: ChatMessage[];
  onSetMessages: (messages: ChatMessage[]) => void;
  onResetMessages: () => void;
}

function renderFormattedText(text: string) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        // Render **bold** segments safely as React elements
        const parts = trimmed.split(/(\*\*[^*]+\*\*)/g).map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-semibold text-navy-950">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        });

        if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
          return (
            <h4 key={idx} className="font-display font-bold text-navy-950 pt-1">
              {trimmed.replace(/^#{2,3}\s+/, '')}
            </h4>
          );
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-violet-600 font-bold">•</span>
              <span>{parts.slice(0).map((p) => (typeof p === 'string' ? p.replace(/^[-*]\s+/, '') : p))}</span>
            </div>
          );
        }

        return <p key={idx}>{parts}</p>;
      })}
    </div>
  );
}

const QUICK_PROMPTS = [
  'Create a personalized Monday–Sunday weekly action plan based on my current roadmap and missing skills.',
  'Which 2 missing skills should I focus on first to become internship-ready fastest?',
  'Give me 4 realistic technical and behavioral interview questions for my target role.',
  'How should I position my current college projects when talking to recruiters?',
];

export function CareerAssistantView({
  profile,
  targetCareer,
  roadmapProgress,
  missingSkills,
  messages,
  onSetMessages,
  onResetMessages,
}: CareerAssistantViewProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const submitPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    onSetMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const reply = await sendAssistantMessage({
        messages: nextHistory,
        profile,
        targetCareer,
        roadmapProgress,
        missingSkills,
      });

      const modelMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        content: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      onSetMessages([...nextHistory, modelMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Career Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitPrompt(input);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Session Context & Weekly Plan Shortcut */}
      <aside className="xl:col-span-4 space-y-4">
        <div className="rounded-xl bg-navy-900 text-white p-5 border border-navy-800 space-y-3">
          <div className="flex items-center gap-2.5">
            <MessageSquareText className="h-5 w-5 text-violet-300" />
            <h1 className="text-base font-bold">Session Memory Active</h1>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Your assistant remembers your profile, target track, study budget, and roadmap progress
            throughout this session.
          </p>
          <div className="pt-2 border-t border-navy-800 space-y-1.5 text-xs">
            <p>
              <span className="text-slate-400">Student:</span> {profile.name}
            </p>
            <p>
              <span className="text-slate-400">Target Track:</span> {targetCareer}
            </p>
            <p className="font-mono tabular-nums">
              <span className="text-slate-400 font-sans">Roadmap:</span>{' '}
              {roadmapProgress.completed}/{roadmapProgress.total} milestones done
            </p>
            <p className="font-mono tabular-nums">
              <span className="text-slate-400 font-sans">Study Budget:</span> {profile.hoursPerDay}{' '}
              hrs/day
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={() => submitPrompt(QUICK_PROMPTS[0])}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-60 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
          >
            <CalendarCheck2 className="h-4 w-4" />
            <span>Generate Weekly Action Plan</span>
          </button>
        </div>

        <div className="rounded-xl bg-white p-5 border border-slate-200 space-y-2.5">
          <p className="text-xs font-bold text-navy-950">Suggested Prompts</p>
          {QUICK_PROMPTS.slice(1).map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => submitPrompt(prompt)}
              className="w-full text-left rounded-lg border border-slate-200 hover:border-violet-300 hover:bg-violet-50/40 p-3 text-xs text-slate-700 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </aside>

      {/* Right: Interactive Chat Thread */}
      <section className="xl:col-span-8 rounded-xl bg-white border border-slate-200 flex flex-col h-[640px]">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-navy-950">SkillBridge Career Mentor</h2>
            <p className="text-xs text-slate-500">
              Ask about coursework, internships, weekly schedules, or technical prep
            </p>
          </div>
          <button
            type="button"
            onClick={onResetMessages}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 ${
                  msg.role === 'user'
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-50 text-slate-800 border border-slate-200/80'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  renderFormattedText(msg.content)
                )}
                <p
                  className={`mt-1.5 text-[10px] font-mono tabular-nums ${
                    msg.role === 'user' ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 inline-flex items-center gap-2 text-xs text-slate-600">
                <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
                <span>Thinking through your career context...</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div
            role="alert"
            className="mx-5 mb-2 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-900"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200 flex gap-2.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI career companion anything..."
            className="flex-1 min-w-0 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>
    </div>
  );
}
