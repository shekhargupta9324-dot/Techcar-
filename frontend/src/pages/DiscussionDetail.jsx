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
import ModalPortal from '../components/ModalPortal';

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
    const token = localStorage.getItem('token');
    const socket = io(socketUrl, { auth: { token } });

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

  useEffect(() => {
    if (!showResolveModal) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowResolveModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showResolveModal]);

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
        <div className="h-6 w-32 rounded bg-paper-muted animate-pulse" />
        <div className="h-48 rounded-xl bg-paper border border-line animate-pulse" />
        <div className="h-28 rounded-xl bg-paper border border-line animate-pulse" />
      </div>
    );
  }

  if (!data || !data.post) {
    return (
      <div className="page-container max-w-4xl text-center">
        <p className="text-danger mb-4">Discussion not found.</p>
        <Link to="/forum" className="btn-secondary">Back to forum</Link>
      </div>
    );
  }

  const { post, replies } = data;

  return (
    <div className="page-container max-w-4xl">
      <Link
        to="/forum"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-racing hover:underline underline-offset-4 mb-6"
      >
        <ArrowLeft size={16} /> Back to forum
      </Link>

      <article className="sheet p-6 sm:p-8 mb-7">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-ink">{post.title}</h1>
          {post.isResolved && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1 text-xs font-semibold text-ok shrink-0">
              <CheckCircle size={13} /> Solved
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-ink-secondary mb-6 pb-5 border-b border-line">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas border border-line px-3 py-1">
            <UserIcon size={13} className="text-racing" /> {post.author?.name || 'Unknown user'}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar size={13} className="text-ink-muted" />
            {new Date(post.createdAt).toLocaleDateString()} at{' '}
            {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <div className="text-sm sm:text-base text-ink leading-relaxed whitespace-pre-wrap max-w-prose">
          {post.content}
        </div>

        <div className="mt-8 pt-4 border-t border-line flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(post.tags || []).map((tag) => (
              <span key={tag} className="rounded-md bg-racing-soft px-2.5 py-0.5 text-xs font-semibold text-racing">
                {tag}
              </span>
            ))}
          </div>

          {user && post.author?._id === user._id && !post.isResolved && (
            <button
              type="button"
              onClick={() => setShowResolveModal(true)}
              className="btn-secondary py-2 px-4 text-xs hover:border-ok hover:text-ok"
            >
              <CheckCircle size={14} /> Mark as solved
            </button>
          )}
        </div>
      </article>

      <div className="mb-4 flex items-center gap-2 text-ink">
        <MessageCircle size={18} className="text-racing" />
        <h2 className="font-heading text-lg font-bold tabular-nums">Replies ({replies.length})</h2>
      </div>

      <div className="space-y-3 mb-7">
        {replies.length === 0 ? (
          <div className="sheet p-8 text-center text-sm text-ink-secondary">
            No replies yet. Add your response below.
          </div>
        ) : (
          replies.map((reply) => {
            const isOwnReply = user && reply.author?._id === user._id;
            return (
              <div key={reply._id} className={`flex ${isOwnReply ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`w-full sm:w-[85%] rounded-xl border p-5 ${
                    isOwnReply ? 'border-racing/25 bg-racing-soft/65' : 'border-line bg-paper shadow-sheet'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3 pb-3 border-b border-line">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-racing text-xs font-heading font-bold text-white">
                      {reply.author?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-ink">
                        {isOwnReply ? 'You' : reply.author?.name || 'Unknown user'}
                      </div>
                      <div className="text-xs text-ink-muted tabular-nums">
                        {new Date(reply.createdAt).toLocaleDateString()} at{' '}
                        {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-ink whitespace-pre-wrap leading-relaxed">{reply.content}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="sheet p-6">
        <h3 className="font-heading text-base font-bold text-ink mb-4">Add a reply</h3>
        {post.isResolved ? (
          <div className="flex items-start gap-3 rounded-lg bg-ok-soft p-4 text-sm text-ok">
            <CheckCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Discussion solved</p>
              <p className="text-xs mt-0.5 opacity-90">No further replies can be added to this thread.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAddReply} className="space-y-4">
            <textarea
              id="reply-content"
              name="replyContent"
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
        <ModalPortal>
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 backdrop-blur-sm p-4 animate-backdrop"
            onClick={() => setShowResolveModal(false)}
          >
            <div className="sheet w-full max-w-md p-6 shadow-lift animate-modal" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5 text-ok">
                  <AlertTriangle size={20} />
                  <h3 className="font-heading text-lg font-bold text-ink">Mark as solved?</h3>
                </div>
                <button
                  type="button"
                  aria-label="Close dialog"
                  onClick={() => setShowResolveModal(false)}
                  className="text-ink-muted hover:text-ink"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="text-sm text-ink-secondary mb-6 leading-relaxed">
                This closes the thread permanently and prevents further replies.
              </p>
              <div className="flex justify-end gap-2.5">
                <button type="button" onClick={() => setShowResolveModal(false)} className="btn-secondary">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmResolve}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-ok px-4 py-2 font-heading text-sm font-semibold text-white hover:opacity-90"
                >
                  <CheckCircle size={15} /> Mark solved
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default DiscussionDetail;
