import axios from 'axios';

import { env } from '../config/env';

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`;

export const geminiClient = {
  async generate(prompt: string): Promise<string> {
    const response = await axios.post(
      `${GEMINI_URL}?key=${env.GEMINI_API_KEY}`,
      {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.9,
          topP: 0.95,
          maxOutputTokens: 700
        }
      },
      { timeout: 20000 }
    );

    const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text || typeof text !== 'string') {
      throw new Error('Gemini response is empty');
    }
    return text;
  }
};
