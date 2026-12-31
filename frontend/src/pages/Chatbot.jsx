import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User } from 'lucide-react';
import api from '../api';

const STARTER_PROMPTS = [
  'When should I renew my PUC certificate?',
  'What documents do I need to carry while driving?',
  'How do I find the nearest RTO office?',
];

const Chatbot = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "I'm your IntelliCar assistant. Ask about document renewals, finding RTOs or service centers, or car recommendations.",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [threadId, setThreadId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { sender: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/chat', { message: trimmed, threadId });
      const data = res.data;
      if (data.success) {
        if (!threadId) setThreadId(data.threadId);
        setMessages((prev) => [...prev, { sender: 'bot', text: data.response }]);
      } else {
        setMessages((prev) => [...prev, { sender: 'bot', text: `Error: ${data.error}` }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Assistant is unavailable right now. Please check the backend connection.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] w-full max-w-4xl flex-col px-5 sm:px-6 py-6 sm:py-8">
      <div className="flex items-center gap-3.5 border-b border-outline-variant/15 pb-5 mb-5">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
          <Bot size={22} />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">IntelliBot Assistant</h1>
          <p className="text-xs text-secondary">Car ownership, compliance, and platform help</p>
        </div>
      </div>

      <div className="glass-card flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 mb-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 flex gap-3 text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-primary text-surface-lowest font-medium rounded-br-sm'
                  : 'bg-surface-container-low border border-outline-variant/15 text-ink rounded-bl-sm'
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {msg.sender === 'user' ? (
                  <User size={16} className="text-surface-lowest" />
                ) : (
                  <Bot size={16} className="text-primary" />
                )}
              </div>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}

        {messages.length === 1 && !loading && (
          <div className="pt-2 flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="rounded-lg border border-outline-variant/20 bg-surface-container-low px-3 py-1.5 text-xs text-secondary hover:border-primary/40 hover:text-ink transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm border border-outline-variant/15 bg-surface-container-low px-4 py-3 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary animate-bounce" />
              <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '120ms' }} />
              <span className="h-2 w-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '240ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <input
          type="text"
          aria-label="Ask IntelliBot a question"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about your car or documents..."
          className="input-field rounded-full py-3.5 pl-5 pr-14 text-sm text-ink"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-surface-lowest transition-colors hover:bg-[#82c7f7] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

export default Chatbot;
