import ForumPost from '../models/ForumPost.js';
import ForumReply from '../models/ForumReply.js';

const MAX_TITLE_LEN = 200;
const MAX_CONTENT_LEN = 5000;
const MAX_TAGS = 8;
const MAX_TAG_LEN = 30;

export function sanitizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return [...new Set(
    tags
      .filter((t) => typeof t === 'string')
      .map((t) => t.trim().slice(0, MAX_TAG_LEN))
      .filter(Boolean)
  )].slice(0, MAX_TAGS);
}

export const getPosts = async (_req, res) => {
  try {
    const posts = await ForumPost.find()
      .populate('author', 'name _id')
      .sort({ createdAt: -1 });

    const postsWithReplyCount = await Promise.all(
      posts.map(async (post) => {
        const replyCount = await ForumReply.countDocuments({ post: post._id });
        return { ...post.toObject(), replyCount };
      })
    );

    return res.json({ success: true, data: postsWithReplyCount });
  } catch (error) {
    console.error('Get forum posts error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load discussions.' });
  }
};

export const createPost = async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    if (typeof title !== 'string' || !title.trim() || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Title and content are required.' });
    }

    const post = await ForumPost.create({
      title: title.trim().slice(0, MAX_TITLE_LEN),
      content: content.trim().slice(0, MAX_CONTENT_LEN),
      tags: sanitizeTags(tags),
      author: req.user._id,
    });

    const populatedPost = await ForumPost.findById(post._id).populate('author', 'name _id');
    const io = req.app.get('io');
    if (io) {
      io.emit('new_discussion', { ...populatedPost.toObject(), replyCount: 0 });
    }

    return res.status(201).json({ success: true, data: populatedPost });
  } catch (error) {
    console.error('Create forum post error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to post discussion.' });
  }
};

export const getPostById = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id).populate('author', 'name _id');
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }

    const replies = await ForumReply.find({ post: req.params.id })
      .populate('author', 'name _id')
      .sort({ createdAt: 1 });

    return res.json({ success: true, data: { post, replies } });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid discussion id.' });
    }
    console.error('Get forum post error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to load discussion.' });
  }
};

export const addReply = async (req, res) => {
  try {
    const { content } = req.body;
    if (typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Reply content is required.' });
    }

    const post = await ForumPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }
    if (post.isResolved) {
      return res.status(400).json({
        success: false,
        message: 'Discussion is marked as solved and cannot accept new replies.',
      });
    }

    const reply = await ForumReply.create({
      post: req.params.id,
      content: content.trim().slice(0, MAX_CONTENT_LEN),
      author: req.user._id,
    });

    const populatedReply = await ForumReply.findById(reply._id).populate('author', 'name _id');
    const io = req.app.get('io');
    if (io) {
      io.emit('new_reply', { discussionId: req.params.id, reply: populatedReply });
    }

    return res.status(201).json({ success: true, data: populatedReply });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid discussion id.' });
    }
    console.error('Add reply error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to post reply.' });
  }
};

export const resolvePost = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found.' });
    }
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to resolve this discussion.' });
    }

    post.isResolved = true;
    await post.save();

    const io = req.app.get('io');
    if (io) {
      io.emit('discussion_resolved', { discussionId: post._id });
    }

    return res.json({ success: true, message: 'Discussion marked as solved.' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid discussion id.' });
    }
    console.error('Resolve post error:', error.message);
    return res.status(500).json({ success: false, message: 'Unable to resolve discussion.' });
  }
};
