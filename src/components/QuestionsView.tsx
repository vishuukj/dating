import React, { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { ImportanceLevel, MatchQuestion, QuestionCategory, UserAnswer } from '../types';
import { IMPORTANCE_LABELS } from '../utils/match';

interface QuestionsViewProps {
  questions: MatchQuestion[];
  userAnswers: Record<string, UserAnswer>;
  onUpdateAnswer: (questionId: string, answer: UserAnswer) => void;
}

const CATEGORIES: ('All' | QuestionCategory)[] = [
  'All',
  'Lifestyle',
  'Dating',
  'Values',
  'Culture',
];

const IMPORTANCES: ImportanceLevel[] = [0, 1, 10, 50];

export const QuestionsView: React.FC<QuestionsViewProps> = ({
  questions,
  userAnswers,
  onUpdateAnswer,
}) => {
  const [category, setCategory] = useState<'All' | QuestionCategory>('All');
  const [editingId, setEditingId] = useState<string | null>(questions[0]?.id ?? null);

  const answeredCount = Object.keys(userAnswers).length;
  const pct = Math.round((answeredCount / Math.max(questions.length, 1)) * 100);

  const visible = questions.filter((q) => category === 'All' || q.category === category);

  const toggleAcceptable = (q: MatchQuestion, optId: string) => {
    const existing = userAnswers[q.id];
    if (!existing) return;
    const set = new Set(existing.acceptableOptionIds);
    if (set.has(optId) && set.size > 1) set.delete(optId);
    else set.add(optId);
    onUpdateAnswer(q.id, { ...existing, acceptableOptionIds: Array.from(set) });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header Progress Card */}
      <div
        className="rounded-[2rem] p-6 sm:p-7 text-white relative overflow-hidden shadow-pop"
        style={{ backgroundColor: 'var(--brand-primary)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/75 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Compatibility Engine
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
              Match Questions
            </h1>
            <p className="text-sm text-white/80 mt-1">
              Every answer and importance weight updates your match % across the app instantly.
            </p>
          </div>
          <div className="shrink-0 bg-white/15 backdrop-blur rounded-2xl px-5 py-3 text-center">
            <div className="font-display text-3xl font-extrabold leading-none">{pct}%</div>
            <div className="text-[11px] font-semibold text-white/80 mt-1">
              {answeredCount} of {questions.length} answered
            </div>
          </div>
        </div>
        <div className="mt-5 h-2 rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-300 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition ${
              category === cat
                ? 'bg-[#0B0B14] text-white'
                : 'bg-white border border-black/10 text-[#0B0B14]/70 hover:border-black/25'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Question Cards */}
      <div className="space-y-4">
        {visible.map((q) => {
          const ans = userAnswers[q.id];
          const isOpen = editingId === q.id || !ans;

          return (
            <div
              key={q.id}
              className="bg-white rounded-3xl border border-black/8 shadow-sm overflow-hidden transition"
            >
              <button
                onClick={() => setEditingId(editingId === q.id ? null : q.id)}
                className="w-full p-5 sm:p-6 flex items-start justify-between gap-4 text-left hover:bg-[#FAFBFD] transition"
              >
                <div className="space-y-1">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-brand-primary">
                    {q.category}
                  </span>
                  <h3 className="font-display text-lg font-extrabold text-[#0B0B14]">
                    {q.prompt}
                  </h3>
                  {ans && !isOpen && (
                    <p className="text-xs text-[#0B0B14]/60">
                      Your answer:{' '}
                      <strong className="text-[#0B0B14]">
                        {q.options.find((o) => o.id === ans.optionId)?.label}
                      </strong>{' '}
                      · Weight: {IMPORTANCE_LABELS[ans.importance]}
                    </p>
                  )}
                </div>
                {ans ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-1" />
                ) : (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-brand-soft text-brand-primary shrink-0">
                    New
                  </span>
                )}
              </button>

              {isOpen && (
                <div className="px-5 sm:px-6 pb-6 pt-1 space-y-5 border-t border-black/5">
                  {/* My Answer */}
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-[#0B0B14]/45 mb-2">
                      Your answer
                    </div>
                    <div className="space-y-2">
                      {q.options.map((opt) => {
                        const selected = ans?.optionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() =>
                              onUpdateAnswer(q.id, {
                                optionId: opt.id,
                                acceptableOptionIds: ans?.acceptableOptionIds?.length
                                  ? ans.acceptableOptionIds
                                  : [opt.id],
                                importance: ans?.importance ?? 10,
                                note: ans?.note,
                              })
                            }
                            className={`w-full text-left px-4 py-3 rounded-2xl border-2 text-sm font-medium transition flex items-center justify-between gap-3 ${
                              selected
                                ? 'border-brand-primary bg-brand-soft text-[#0B0B14] font-semibold'
                                : 'border-black/10 hover:border-black/25 text-[#0B0B14]/80'
                            }`}
                          >
                            <span>{opt.label}</span>
                            <span
                              className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                                selected
                                  ? 'border-brand-primary bg-brand-primary'
                                  : 'border-black/20'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {ans && (
                    <>
                      {/* Acceptable Answers */}
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-[#0B0B14]/45 mb-2">
                          Answers you’d accept from a match
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {q.options.map((opt) => {
                            const ok = ans.acceptableOptionIds.includes(opt.id);
                            return (
                              <button
                                key={opt.id}
                                onClick={() => toggleAcceptable(q, opt.id)}
                                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                                  ok
                                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                    : 'bg-white border-black/12 text-[#0B0B14]/55'
                                }`}
                              >
                                {ok ? '✓ ' : '+ '}
                                {opt.label.split('—')[0].trim()}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Importance */}
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-[#0B0B14]/45 mb-2">
                          How important is this to you?
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {IMPORTANCES.map((lvl) => {
                            const active = ans.importance === lvl;
                            return (
                              <button
                                key={lvl}
                                onClick={() =>
                                  onUpdateAnswer(q.id, { ...ans, importance: lvl })
                                }
                                className={`py-2.5 px-3 rounded-xl border-2 text-xs font-bold transition ${
                                  active
                                    ? 'border-brand-primary bg-brand-soft text-brand-primary'
                                    : 'border-black/10 text-[#0B0B14]/65 hover:border-black/25'
                                }`}
                              >
                                {IMPORTANCE_LABELS[lvl]}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Optional Note */}
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#0B0B14]/45 mb-1.5">
                          Explain your answer (optional)
                        </label>
                        <input
                          type="text"
                          value={ans.note ?? ''}
                          onChange={(e) =>
                            onUpdateAnswer(q.id, { ...ans, note: e.target.value })
                          }
                          placeholder="Add a note matches can read on your profile..."
                          className="w-full px-4 py-2.5 rounded-xl border border-black/12 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
