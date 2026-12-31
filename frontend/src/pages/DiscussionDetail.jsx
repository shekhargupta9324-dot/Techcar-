import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import {
  Loader2,
  ArrowLeft,
  User as UserIcon,
  Calendar,
  Reply,
  MessageCircle,
  CheckCircle,
  AlertTriangle,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';

const DiscussionDetail = () => {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);

  const fetchThread = useCallback(async () => {
    try {
      const res = await api.get(`/forum/${id}`);
      setData(res.data.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load discussion.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchThread();

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const socketUrl = apiUrl.endsWith('/api') ? apiUrl.slice(0, -4) : apiUrl;
    const socket = io(socketUrl);

    socket.on('new_reply', (payload) => {
      if (payload.discussionId === id) {
        setData((prev) => {
          if (!prev) return prev;
          if (prev.replies.some((r) => r._id === payload.reply._id)) return prev;
          return { ...prev, replies: [...prev.replies, payload.reply] };
        });
      }
    });

    socket.on('discussion_resolved', (payload) => {
      if (payload.discussionId === id) {
        setData((prev) => (prev ? { ...prev, post: { ...prev.post, isResolved: true } } : prev));
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [id, fetchThread]);

  const handleAddReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/forum/${id}/reply`, { content: replyContent });
      setReplyContent('');
      fetchThread();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Error posting reply.');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmResolve = async () => {
    setShowResolveModal(false);
    try {
      await api.put(`/forum/${id}/resolve`);
      toast.success('Discussion marked as solved.');
      fetchThread();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Error resolving discussion.');
    }
  };

  if (loading) {
    return (
      <div className="page-container max-w-4xl space-y-5">
        <div className="h-6 w-32 rounded bg-surface-container animate-pulse" />
        <div className="h-48 rounded-xl bg-surface-container animate-pulse" />
        <div className="h-28 rounded-xl bg-surface-container animate-pulse" />
      </div>
    );
  }

  if (!data || !data.post) {
    return (
      <div className="page-container max-w-4xl text-center">
        <p className="text-red-300 mb-4">Discussion not found.</p>
        <Link to="/forum" className="btn-secondary">Back to forum</Link>
      </div>
    );
  }

  const { post, replies } = data;

  return (
    <div className="page-container max-w-4xl">
      <Link
        to="/forum"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4 mb-6"
      >
        <ArrowLeft size={16} /> Back to forum
      </Link>

      <article className="glass-card p-6 sm:p-8 mb-8">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink">{post.title}</h1>
          {post.isResolved && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 shrink-0">
              <CheckCircle size={13} /> Solved
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-secondary mb-6 pb-5 border-b border-outline-variant/15">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1">
            <UserIcon size={13} className="text-primary" /> {post.author?.name || 'Unknown user'}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar size={13} className="text-muted" />
            {new Date(post.createdAt).toLocaleDateString()} at{' '}
            {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <div className="text-sm sm:text-base text-ink/90 leading-relaxed whitespace-pre-wrap max-w-prose">
          {post.content}
        </div>

        <div className="mt-8 pt-4 border-t border-outline-variant/15 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(post.tags || []).map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary"
              >
                {tag}
              </span>
            ))}
          </div>

          {user && post.author?._id === user._id && !post.isResolved && (
            <button
              type="button"
              onClick={() => setShowResolveModal(true)}
              className="btn-secondary py-2 px-4 text-xs hover:border-emerald-400/40 hover:text-emerald-300"
            >
              <CheckCircle size={14} /> Mark as solved
            </button>
          )}
        </div>
      </article>

      <div className="mb-4 flex items-center gap-2 text-ink">
        <MessageCircle size={18} className="text-primary" />
        <h2 className="font-heading text-lg font-semibold tabular-nums">Replies ({replies.length})</h2>
      </div>

      <div className="space-y-3 mb-8">
        {replies.length === 0 ? (
          <div className="glass-card p-8 text-center text-sm text-secondary">
            No replies yet. Add your response below.
          </div>
        ) : (
          replies.map((reply) => {
            const isOwnReply = user && reply.author?._id === user._id;
            return (
              <div key={reply._id} className={`flex ${isOwnReply ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`w-full sm:w-[85%] rounded-xl border p-5 ${
                    isOwnReply
                      ? 'border-primary/25 bg-primary/10'
                      : 'border-outline-variant/15 bg-surface-container'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3 pb-3 border-b border-outline-variant/15">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-container-highest text-xs font-heading font-bold text-primary">
                      {reply.author?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-ink">
                        {isOwnReply ? 'You' : reply.author?.name || 'Unknown user'}
                      </div>
                      <div className="text-xs text-muted tabular-nums">
                        {new Date(reply.createdAt).toLocaleDateString()} at{' '}
                        {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-ink/90 whitespace-pre-wrap leading-relaxed">{reply.content}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="glass-card p-6">
        <h3 className="font-heading text-base font-semibold text-ink mb-4">Add a reply</h3>
        {post.isResolved ? (
          <div className="flex items-start gap-3 rounded-lg border border-emerald-400/25 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            <CheckCircle size={18} className="mt-0.5 shrink-0 text-emerald-300" />
            <div>
              <p className="font-semibold">Discussion solved</p>
              <p className="text-emerald-200/80 text-xs mt-0.5">No further replies can be added to this thread.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAddReply} className="space-y-4">
            <textarea
              aria-label="Write your reply"
              className="input-field min-h-[110px] resize-y"
              placeholder="Write your advice or reply here..."
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              required
            />
            <div className="flex justify-end">
              <button disabled={submitting} type="submit" className="btn-primary px-6">
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Reply size={16} />}
                {submitting ? 'Posting...' : 'Post reply'}
              </button>
            </div>
          </form>
        )}
      </div>

      {showResolveModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowResolveModal(false)}
        >
          <div
            className="glass-card w-full max-w-md p-6 shadow-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5 text-emerald-300">
                <AlertTriangle size={20} />
                <h3 className="font-heading text-lg font-bold text-ink">Mark as solved?</h3>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setShowResolveModal(false)}
                className="text-muted hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-secondary mb-6 leading-relaxed">
              This closes the thread permanently and prevents further replies.
            </p>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowResolveModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmResolve}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 font-heading text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
              >
                <CheckCircle size={15} /> Mark solved
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscussionDetail;
