import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GENAI_API_KEY,
});

const SYSTEM_INSTRUCTION =
  'You are the Techcar garage assistant. Keep answers concise, practical, and plain text only (no markdown, bolding, asterisks, or hashtags). Stick to 3-4 short sentences. Only answer questions related to cars, ownership, documents, maintenance, driving, or Techcar; politely decline unrelated topics.';

const getGeminiResponse = async (messages) => {
  const formattedHistory = messages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: formattedHistory,
    config: { systemInstruction: SYSTEM_INSTRUCTION },
  });

  const text = response?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Model returned an empty response');
  }
  return text;
};

export default getGeminiResponse;
