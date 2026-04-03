import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Send, Loader2, PenTool, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';

type Msg = { role: 'user' | 'assistant'; content: string };
type Mode = 'grant_writer' | 'brand_builder';

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-assistant`;

export default function MobileAIAssistant() {
  const { user } = useAuth();
  const [mode, setMode] = useState<Mode>('grant_writer');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setMessages([]);
  };

  const send = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg: Msg = { role: 'user', content: input.trim() };
    const allMessages = [...messages, userMsg];
    setMessages(allMessages);
    setInput('');
    setIsLoading(true);

    let assistantSoFar = '';
    const upsert = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant') {
          return prev.map((m, i) => i === prev.length - 1 ? { ...m, content: assistantSoFar } : m);
        }
        return [...prev, { role: 'assistant', content: assistantSoFar }];
      });
    };

    try {
      const resp = await fetch(CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: allMessages, mode }),
      });

      if (!resp.ok || !resp.body) {
        const err = await resp.json().catch(() => ({ error: 'Failed' }));
        upsert(err.error || 'Something went wrong. Please try again.');
        setIsLoading(false);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });

        let idx: number;
        while ((idx = buf.indexOf('\n')) !== -1) {
          let line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          if (line.endsWith('\r')) line = line.slice(0, -1);
          if (!line.startsWith('data: ')) continue;
          const json = line.slice(6).trim();
          if (json === '[DONE]') break;
          try {
            const parsed = JSON.parse(json);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) upsert(content);
          } catch { buf = line + '\n' + buf; break; }
        }
      }
    } catch {
      upsert('Connection error. Please try again.');
    }
    setIsLoading(false);
  };

  if (!user) {
    return (
      <div className="px-4 py-16 text-center space-y-3">
        <p className="text-muted-foreground">Sign in to use the AI assistant</p>
        <Link to="/m/auth" className="text-sm font-bold text-primary">Sign in →</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 space-y-3">
        <Link to="/m" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div className="flex gap-2 rounded-full bg-muted/70 p-0.5">
          <button
            onClick={() => switchMode('grant_writer')}
            className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all press ${
              mode === 'grant_writer' ? 'gradient-primary text-primary-foreground shadow-glow' : 'text-muted-foreground'
            }`}
          >
            <PenTool className="h-3.5 w-3.5 inline mr-1" /> Grant Writer
          </button>
          <button
            onClick={() => switchMode('brand_builder')}
            className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all press ${
              mode === 'brand_builder' ? 'gradient-primary text-primary-foreground shadow-glow' : 'text-muted-foreground'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 inline mr-1" /> Brand Builder
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 space-y-3 pb-4">
        {messages.length === 0 && (
          <div className="text-center py-12 space-y-2 animate-fade-in">
            <div className="h-14 w-14 rounded-2xl gradient-primary flex items-center justify-center mx-auto shadow-glow">
              {mode === 'grant_writer' ? <PenTool className="h-6 w-6 text-primary-foreground" /> : <Sparkles className="h-6 w-6 text-primary-foreground" />}
            </div>
            <h2 className="font-display text-lg text-foreground">
              {mode === 'grant_writer' ? 'Grant Writing Assistant' : 'Brand Building Assistant'}
            </h2>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              {mode === 'grant_writer'
                ? 'I can help you write grant proposals, review applications, and find funding opportunities.'
                : 'I can help you build your personal brand, craft content, and tell your story.'}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-3">
              {(mode === 'grant_writer'
                ? ['Help me write a proposal for TEF', 'Review my grant application', 'What grants suit fintech in Nigeria?']
                : ['Write a LinkedIn bio for me', 'Create a pitch for my startup', 'Help me write a thought leadership post']
              ).map(s => (
                <button
                  key={s}
                  onClick={() => { setInput(s); }}
                  className="text-xs bg-card border border-border rounded-full px-3 py-1.5 text-muted-foreground press"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
              m.role === 'user'
                ? 'gradient-primary text-primary-foreground'
                : 'bg-card border border-border text-foreground'
            }`}>
              <p className="whitespace-pre-wrap">{m.content}</p>
            </div>
          </div>
        ))}
        {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
          <div className="flex justify-start">
            <div className="bg-card border border-border rounded-2xl px-4 py-3">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2 border-t border-border/40">
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything..."
            className="rounded-xl h-11 bg-card border-border/60 flex-1"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="h-11 w-11 rounded-xl gradient-primary flex items-center justify-center shadow-glow press disabled:opacity-50"
          >
            <Send className="h-4 w-4 text-primary-foreground" />
          </button>
        </form>
      </div>
    </div>
  );
}
