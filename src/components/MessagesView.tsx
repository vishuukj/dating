import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Sparkles } from 'lucide-react';
import { ChatMessage, DatingProfile, MatchScore } from '../types';

interface MessagesViewProps {
  matchedProfiles: { profile: DatingProfile; score: MatchScore }[];
  conversations: Record<string, ChatMessage[]>;
  activeChatId: string | null;
  typingId: string | null;
  onSelectChat: (id: string) => void;
  onSendMessage: (id: string, text: string) => void;
  onInspectProfile: (id: string) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  matchedProfiles,
  conversations,
  activeChatId,
  typingId,
  onSelectChat,
  onSendMessage,
  onInspectProfile,
}) => {
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const selected =
    matchedProfiles.find((m) => m.profile.id === activeChatId) ?? matchedProfiles[0];
  const messages = selected ? conversations[selected.profile.id] ?? [] : [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, typingId, selected?.profile.id]);

  if (matchedProfiles.length === 0) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center px-6">
        <div className="w-16 h-16 rounded-3xl bg-brand-soft text-brand-primary flex items-center justify-center mx-auto mb-5">
          <MessageCircle className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-extrabold text-[#0B0B14]">
          No conversations yet
        </h2>
        <p className="text-sm text-[#0B0B14]/60 mt-2">
          Once you mutually match with someone, your conversations and smart icebreakers will appear here.
        </p>
      </div>
    );
  }

  const icebreakers = selected
    ? [
        selected.profile.interests[0]
          ? `Loved your prompt about ${selected.profile.interests[0].toLowerCase()} — what got you into it?`
          : `Hey ${selected.profile.name}, what’s the highlight of your week so far?`,
        `We matched at ${selected.score.percent}%! Coffee walk or hidden dinner spot for a first date?`,
        selected.score.breakdown[0]
          ? `Saw we both answered "${selected.score.breakdown[0].theirOptionLabel}" — great minds.`
          : `Hey ${selected.profile.name}, how’s your week going?`,
      ]
    : [];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !draft.trim()) return;
    onSendMessage(selected.profile.id, draft.trim());
    setDraft('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      <div className="bg-white rounded-[2rem] border border-black/8 shadow-card overflow-hidden grid md:grid-cols-12 h-[calc(100vh-148px)] min-h-[540px]">
        {/* Sidebar */}
        <aside className="md:col-span-4 border-r border-black/8 flex flex-col">
          <div className="p-5 border-b border-black/6">
            <h1 className="font-display text-xl font-extrabold text-[#0B0B14]">Messages</h1>
            <p className="text-xs text-[#0B0B14]/50 mt-0.5">
              {matchedProfiles.length} active {matchedProfiles.length === 1 ? 'match' : 'matches'}
            </p>
          </div>
          <div className="overflow-y-auto flex-1 divide-y divide-black/5">
            {matchedProfiles.map(({ profile, score }) => {
              const msgs = conversations[profile.id] ?? [];
              const last = msgs[msgs.length - 1];
              const active = selected?.profile.id === profile.id;
              return (
                <button
                  key={profile.id}
                  onClick={() => onSelectChat(profile.id)}
                  className={`w-full p-4 flex items-center gap-3 text-left transition ${
                    active ? 'bg-brand-soft/70' : 'hover:bg-[#F7F8FC]'
                  }`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={profile.photos[0]}
                      alt={profile.name}
                      className="w-12 h-12 rounded-full object-cover object-top"
                    />
                    {profile.online && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-[#0B0B14] truncate">
                        {profile.name}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-600 shrink-0">
                        {score.percent}%
                      </span>
                    </div>
                    <p className="text-xs text-[#0B0B14]/55 truncate mt-0.5">
                      {typingId === profile.id
                        ? 'Typing...'
                        : last
                        ? last.text
                        : 'New match — say hi!'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Conversation */}
        {selected && (
          <section className="md:col-span-8 flex flex-col min-h-0">
            {/* Chat Header */}
            <div className="px-5 py-4 border-b border-black/8 flex items-center justify-between gap-3 bg-white">
              <button
                onClick={() => onInspectProfile(selected.profile.id)}
                className="flex items-center gap-3 text-left group"
              >
                <img
                  src={selected.profile.photos[0]}
                  alt={selected.profile.name}
                  className="w-10 h-10 rounded-full object-cover object-top"
                />
                <div>
                  <div className="font-display font-extrabold text-sm text-[#0B0B14] group-hover:text-brand-primary transition">
                    {selected.profile.name}, {selected.profile.age}
                  </div>
                  <div className="text-xs text-[#0B0B14]/55">
                    {selected.score.percent}% Match · {selected.profile.lastActive}
                  </div>
                </div>
              </button>
              <button
                onClick={() => onInspectProfile(selected.profile.id)}
                className="text-xs font-bold px-3.5 py-1.5 rounded-full border border-black/12 hover:border-brand-primary hover:text-brand-primary transition"
              >
                View Profile
              </button>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F9FAFD]">
              {messages.length === 0 && (
                <div className="py-6 text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-soft text-brand-primary text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    Smart icebreakers based on your quiz
                  </div>
                  <div className="flex flex-col gap-2 max-w-md mx-auto">
                    {icebreakers.map((line) => (
                      <button
                        key={line}
                        onClick={() => onSendMessage(selected.profile.id, line)}
                        className="text-left text-xs font-medium bg-white border border-black/10 hover:border-brand-primary rounded-2xl px-4 py-3 text-[#0B0B14]/80 transition shadow-sm"
                      >
                        “{line}”
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      msg.sender === 'me'
                        ? 'bg-brand-primary text-white rounded-br-md'
                        : 'bg-white text-[#0B0B14] border border-black/6 rounded-bl-md'
                    }`}
                  >
                    {msg.isIntro && (
                      <div className="text-[10px] font-bold uppercase tracking-wider opacity-75 mb-1">
                        Intro Message
                      </div>
                    )}
                    <p>{msg.text}</p>
                    <span
                      className={`block text-[10px] mt-1 ${
                        msg.sender === 'me' ? 'text-white/65 text-right' : 'text-[#0B0B14]/40'
                      }`}
                    >
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {typingId === selected.profile.id && (
                <div className="flex justify-start">
                  <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-black/6 shadow-sm flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#0B0B14]/35 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-[#0B0B14]/35 animate-bounce [animation-delay:0.15s]" />
                    <span className="w-2 h-2 rounded-full bg-[#0B0B14]/35 animate-bounce [animation-delay:0.3s]" />
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className="p-4 border-t border-black/8 bg-white flex items-center gap-2.5"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${selected.profile.name}...`}
                className="flex-1 px-4 py-3 rounded-full bg-[#F4F5F8] border border-transparent focus:border-brand-primary focus:bg-white focus:outline-none text-sm transition"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="w-11 h-11 rounded-full bg-brand-primary text-white flex items-center justify-center shrink-0 disabled:opacity-40 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  );
};
