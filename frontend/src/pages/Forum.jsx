import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import {
  Loader2,
  MessageSquarePlus,
  MessageCircle,
  User as UserIcon,
  Calendar,
  CheckCircle,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { io } from 'socket.io-client';

const Forum = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', tags: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchPosts();

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    const socketUrl = apiUrl.endsWith('/api') ? apiUrl.slice(0, -4) : apiUrl;
    const socket = io(socketUrl);

    socket.on('new_discussion', (payload) => {
      setPosts((prev) => (prev.some((p) => p._id === payload._id) ? prev : [payload, ...prev]));
    });

    socket.on('discussion_resolved', (payload) => {
      setPosts((prev) => prev.map((p) => (p._id === payload.discussionId ? { ...p, isResolved: true } : p)));
    });

    socket.on('new_reply', (payload) => {
      setPosts((prev) =>
        prev.map((p) => (p._id === payload.discussionId ? { ...p, replyCount: (p.replyCount || 0) + 1 } : p))
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await api.get('/forum');
      setPosts(res.data.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load discussions.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const tagsArray = formData.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
      await api.post('/forum', { ...formData, tags: tagsArray });
      setShowForm(false);
      setFormData({ title: '', content: '', tags: '' });
      fetchPosts();
      toast.success('Discussion posted.');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Error posting discussion.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container space-y-4">
        <div className="h-14 w-64 rounded-xl bg-surface-container animate-pulse mb-6" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-surface-container animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="text-3xl font-heading font-bold text-ink">Community Forum</h1>
          <p className="mt-1 text-sm text-secondary">
            Ask maintenance questions and share ownership tips with other drivers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className={showForm ? 'btn-secondary shrink-0' : 'btn-primary shrink-0'}
        >
          {showForm ? (
            <>
              <X size={16} /> Cancel
            </>
          ) : (
            <>
              <MessageSquarePlus size={16} /> New discussion
            </>
          )}
        </button>
      </div>

      {showForm && (
        <div className="glass-card p-6 mb-8">
          <h2 className="font-heading text-lg font-semibold text-ink mb-4">Start a discussion</h2>
          <form onSubmit={handleCreatePost} className="space-y-4">
            <div>
              <label htmlFor="forum-title" className="field-label">Title</label>
              <input
                id="forum-title"
                className="input-field"
                placeholder="e.g. Best zero-dep insurance provider for compact SUVs?"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="forum-content" className="field-label">Details</label>
              <textarea
                id="forum-content"
                className="input-field min-h-[120px] resize-y"
                placeholder="Describe your question or issue in detail..."
                required
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="forum-tags" className="field-label">
                Tags <span className="text-muted font-normal">(comma-separated)</span>
              </label>
              <input
                id="forum-tags"
                className="input-field"
                placeholder="engine, maintenance, insurance"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
              <button disabled={submitting} type="submit" className="btn-primary px-6">
                {submitting ? <Loader2 size={16} className="animate-spin" /> : null}
                {submitting ? 'Posting...' : 'Post discussion'}
              </button>
            </div>
          </form>
        </div>
      )}

      {posts.length === 0 ? (
        <div className="glass-card p-12 text-center flex flex-col items-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-high text-muted">
            <MessageCircle size={22} />
          </div>
          <h2 className="font-heading text-lg font-semibold text-ink">No discussions yet</h2>
          <p className="mt-1 mb-5 text-sm text-secondary">Be the first to start a conversation.</p>
          {!showForm && (
            <button type="button" onClick={() => setShowForm(true)} className="btn-primary">
              Start discussion
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Link key={post._id} to={`/forum/${post._id}`} className="block group">
              <div className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-primary/40">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    <h2 className="font-heading text-lg font-semibold text-ink group-hover:text-primary transition-colors">
                      {post.title}
                    </h2>
                    {post.isResolved && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                        <CheckCircle size={12} /> Solved
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-secondary line-clamp-2 max-w-3xl leading-relaxed mb-3">
                    {post.content}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <UserIcon size={13} /> {post.author?.name || 'Unknown user'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar size={13} /> {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-outline-variant/15 bg-surface-container-low px-3.5 py-2 shrink-0 w-fit">
                  <MessageCircle size={16} className="text-secondary" />
                  <span className="font-heading text-sm font-semibold text-ink tabular-nums">
                    {post.replyCount || 0}
                  </span>
                  <span className="text-xs text-muted sm:hidden">replies</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Forum;
