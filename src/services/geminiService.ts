import { z } from 'zod';

import { env } from '../config/env';
import { geminiClient } from '../integrations/geminiClient';
import type { AICaption, LocationPayload } from '../types/domain';
import { buildGeminiThaiCaptionPrompt } from '../prompts/geminiCaptionPrompt';
import { retry } from '../utils/retry';

const captionSchema = z.object({
  title: z.string().min(1),
  caption: z.string().min(1),
  hashtags: z.array(z.string().regex(/^#/))
});

const extractJsonCandidate = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed;
  }
  const first = trimmed.indexOf('{');
  const last = trimmed.lastIndexOf('}');
  if (first >= 0 && last > first) {
    return trimmed.slice(first, last + 1);
  }
  throw new Error('No JSON object found in Gemini response');
};

export const geminiService = {
  async generateThaiCaption(imageUrls: string[], location: LocationPayload | null): Promise<AICaption> {
    const prompt = buildGeminiThaiCaptionPrompt({ imageUrls, location });
    try {
      const raw = await retry(() => geminiClient.generate(prompt), 3, 700);
      const jsonText = extractJsonCandidate(raw);
      const parsed = JSON.parse(jsonText) as unknown;
      return captionSchema.parse(parsed);
    } catch (error) {
      if (!env.GEMINI_FALLBACK_ENABLED) {
        throw error;
      }

      const locationName = location?.title ?? location?.address ?? 'สถานที่นี้';
      return {
        title: `ชวนไปเช็กอินที่ ${locationName}`,
        caption:
          `วันนี้ได้มีโอกาสแวะมา ${locationName} บรรยากาศดีมาก มุมถ่ายรูปสวยทุกมุมและเหมาะกับการพักใจสุดๆ ` +
          `ใครกำลังหาที่เที่ยวหรือคาเฟ่ใหม่ๆ แนะนำให้ลองมา แล้วกลับมาเล่าให้ฟังกันนะ`,
        hashtags: [
          '#เที่ยวไทย',
          '#คาเฟ่',
          '#รีวิวที่เที่ยว',
          '#ถ่ายรูปสวย',
          '#วันหยุด',
          '#ไปด้วยกัน'
        ]
      };
    }
  }
};
