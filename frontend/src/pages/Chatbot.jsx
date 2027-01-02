import { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Copy, Check, RotateCcw } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../api';

const MAX_MESSAGE_LEN = 2000;

const INITIAL_MESSAGE = {
  sender: 'bot',
  text: "I'm your Techcar assistant. Ask about document renewals, finding RTOs or service centers, or car recommendations.",
};

const STARTER_PROMPTS = [
  'When should I renew my PUC certificate?',
  'What documents do I need to carry while driving?',
  'How do I find the nearest RTO office?',
];

const Chatbot = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [loading, setLoading] = useState(false);
  const [threadId, setThreadId] = useState(null);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const messagesEndRef = useRef(null);

  const handleCopy = async (idx, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      toast.success('Reply copied.');
      setTimeout(() => setCopiedIdx((prev) => (prev === idx ? null : prev)), 1800);
    } catch {
      toast.error('Could not copy reply.');
    }
  };

  const handleResetChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setThreadId(null);
    setInput('');
    setCopiedIdx(null);
  };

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
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] lg:h-screen w-full max-w-4xl flex-col px-5 sm:px-8 py-6 sm:py-8">
      <div className="flex items-center justify-between gap-3.5 border-b border-line pb-5 mb-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-racing text-white">
            <Bot size={22} />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-extrabold text-ink">Garage Assistant</h1>
            <p className="text-xs text-ink-secondary">Ownership, compliance, and service guidance</p>
          </div>
        </div>
        {messages.length > 1 && (
          <button type="button" onClick={handleResetChat} className="btn-secondary py-1.5 px-3 text-xs shrink-0">
            <RotateCcw size={14} /> New chat
          </button>
        )}
      </div>

      <div className="sheet flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 mb-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col w-full animate-rise ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 flex gap-3 text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-racing text-white font-medium rounded-br-sm'
                  : 'bg-canvas border border-line text-ink rounded-bl-sm'
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {msg.sender === 'user' ? (
                  <User size={16} className="text-white/90" />
                ) : (
                  <Bot size={16} className="text-racing" />
                )}
              </div>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
            {msg.sender === 'bot' && i > 0 && (
              <button
                type="button"
                onClick={() => handleCopy(i, msg.text)}
                className="mt-1 ml-1 inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-ink-muted hover:text-ink transition-colors"
              >
                {copiedIdx === i ? <Check size={11} className="text-ok" /> : <Copy size={11} />}
                {copiedIdx === i ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
        ))}

        {messages.length === 1 && !loading && (
          <div className="pt-2 flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="rounded-lg border border-line-strong bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-racing hover:text-racing transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm border border-line bg-canvas px-4 py-3 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-racing animate-bounce" />
              <span className="h-2 w-2 rounded-full bg-racing animate-bounce" style={{ animationDelay: '120ms' }} />
              <span className="h-2 w-2 rounded-full bg-racing animate-bounce" style={{ animationDelay: '240ms' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-1.5">
        <div className="relative flex items-center gap-2">
          <input
            id="chat-input"
            name="chatMessage"
            type="text"
            maxLength={MAX_MESSAGE_LEN}
            aria-label="Ask the garage assistant a question"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about your car or documents..."
            className="input-field rounded-full py-3.5 pl-5 pr-14 text-sm text-ink shadow-sheet"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="absolute right-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-racing text-white transition-colors hover:bg-racing-hover disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send size={16} />
          </button>
        </div>
        {input.length > MAX_MESSAGE_LEN - 250 && (
          <p className="text-right text-[11px] text-ink-muted tabular-nums pr-3">
            {input.length} / {MAX_MESSAGE_LEN}
          </p>
        )}
      </form>
    </div>
  );
};

export default Chatbot;
