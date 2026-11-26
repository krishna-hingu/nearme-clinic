'use client';
import { useState, useRef, useEffect } from 'react';
import { Clinic, ChatResponse } from '@/types';
import ClinicCard from './ClinicCard';
import { sendChatMessage } from '@/lib/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  clinics?: Clinic[];
  error?: boolean;
}

interface Props {
  onSelectClinic?: (clinic: Clinic) => void;
}

export default function AssistantPanel({ onSelectClinic }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: 'Hello! I can help you find clinics. Try typing: "Find a dental clinic in Pune" or "Eye clinic in Baner".',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setMessages(msgs => [...msgs, { role: 'user', content: text }]);
    setLoading(true);

    try {
      const res: ChatResponse = await sendChatMessage(text);
      setMessages(msgs => [
        ...msgs,
        {
          role: 'assistant',
          content: res.data.message,
          clinics: res.data.clinics,
        },
      ]);
    } catch {
      setMessages(msgs => [
        ...msgs,
        {
          role: 'assistant',
          content: 'Sorry, I had trouble connecting to the backend. Please ensure the backend is running on port 5000.',
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col h-[520px]">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-9 h-9 bg-[#00C2A8] rounded-full flex items-center justify-center text-white font-bold text-sm">
          AI
        </div>
        <div>
          <p className="font-semibold text-[#0A1F44] text-sm">Clinic Assistant</p>
          <p className="text-xs text-gray-400">Search & recommendations</p>
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto p-4 space-y-4"
        aria-live="polite"
        aria-label="Conversation"
      >
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-xs sm:max-w-sm ${msg.role === 'user' ? 'order-2' : 'order-1'}`}>
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#00C2A8] text-white rounded-br-xs'
                    : msg.error
                    ? 'bg-red-50 text-red-700 border border-red-200 rounded-bl-xs'
                    : 'bg-slate-100 text-slate-800 rounded-bl-xs'
                }`}
              >
                {msg.content}
              </div>
              {msg.clinics && msg.clinics.length > 0 && (
                <div className="mt-3 space-y-2">
                  {msg.clinics.map(clinic => (
                    <ClinicCard key={clinic._id} clinic={clinic} onSelect={onSelectClinic} />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 rounded-2xl rounded-bl-xs px-4 py-3 text-slate-400 text-sm animate-pulse">
              Searching verified clinics…
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-gray-100 flex gap-2">
        <input
          className="input flex-1 py-2 text-sm"
          type="text"
          placeholder="Ask for clinic recommendations…"
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={loading}
          maxLength={500}
          aria-label="Message to assistant"
        />
        <button
          type="submit"
          className="btn-primary px-4 py-2 text-sm"
          disabled={loading || !input.trim()}
          aria-label="Send message"
        >
          Send
        </button>
      </form>
    </div>
  );
}
