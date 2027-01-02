import crypto from 'node:crypto';
import Thread from '../models/thread.model.js';
import getGeminiResponse from '../utils/gemini.js';

const MAX_MESSAGE_LENGTH = 2000;

export const sendMessage = async (req, res) => {
  try {
    const { threadId, message } = req.body;

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ success: false, error: 'Message is required' });
    }
    const cleanMessage = message.trim();
    if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        success: false,
        error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
      });
    }

    let thread;
    if (threadId !== undefined && threadId !== null && threadId !== '') {
      if (typeof threadId !== 'string') {
        return res.status(400).json({ success: false, error: 'Invalid threadId' });
      }
      thread = await Thread.findOne({ threadId, user: req.user._id });
      if (!thread) {
        return res.status(404).json({ success: false, error: 'Thread not found' });
      }
    } else {
      thread = new Thread({
        user: req.user._id,
        threadId: `thread_${crypto.randomUUID()}`,
        messages: [],
      });
    }

    thread.messages.push({ role: 'user', content: cleanMessage });
    const aiResponse = await getGeminiResponse(thread.messages);
    thread.messages.push({ role: 'assistant', content: aiResponse });
    thread.updatedAt = Date.now();
    await thread.save();

    return res.status(200).json({
      success: true,
      threadId: thread.threadId,
      response: aiResponse,
      messages: thread.messages,
    });
  } catch (error) {
    console.error('Chat error:', error.message);

    const isQuotaError =
      error.message?.includes('429') ||
      error.message?.includes('quota') ||
      error.message?.includes('RESOURCE_EXHAUSTED');

    return res.status(isQuotaError ? 429 : 500).json({
      success: false,
      error: isQuotaError
        ? 'The assistant is busy right now. Please wait a minute and try again.'
        : 'Unable to generate a response right now.',
    });
  }
};

export const getThread = async (req, res) => {
  try {
    const { threadId } = req.params;
    const thread = await Thread.findOne({ threadId, user: req.user._id });

    if (!thread) {
      return res.status(404).json({ success: false, error: 'Thread not found' });
    }

    return res.status(200).json({ success: true, thread });
  } catch (error) {
    console.error('Fetch thread error:', error.message);
    return res.status(500).json({ success: false, error: 'Unable to load thread.' });
  }
};
