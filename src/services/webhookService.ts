import type { WebhookEvent } from '@line/bot-sdk';

import { logger } from '../config/logger';
import { draftRepository } from '../repositories/draftRepository';
import { draftImageRepository } from '../repositories/draftImageRepository';
import { postLogRepository } from '../repositories/postLogRepository';
import { userRepository } from '../repositories/userRepository';
import { webhookEventRepository } from '../repositories/webhookEventRepository';
import { draftService } from './draftService';
import { facebookPostingService } from './facebookPostingService';
import { flexMessageService } from './flexMessageService';
import { geminiService } from './geminiService';
import { imageService } from './imageService';
import { lineClient } from '../integrations/lineClient';

const CREATE_POST_COMMAND = 'สร้างโพส';

const parsePostback = (data: string): Record<string, string> =>
  data.split('&').reduce<Record<string, string>>((acc, pair) => {
    const [k, v] = pair.split('=');
    if (k && v) acc[k] = decodeURIComponent(v);
    return acc;
  }, {});

export const webhookService = {
  async handleEvents(events: WebhookEvent[]): Promise<void> {
    await Promise.all(events.map((event) => this.handleSingleEvent(event)));
  },

  async handleSingleEvent(event: WebhookEvent): Promise<void> {
    if (event.type !== 'message' && event.type !== 'postback') return;
    if (!event.replyToken || event.replyToken === '00000000000000000000000000000000') return;

    if (event.webhookEventId && (await webhookEventRepository.isProcessed(event.webhookEventId))) {
      return;
    }

    if (event.source.type !== 'user') return;
    const userId = await userRepository.upsertByLineUserId(event.source.userId);
    const draft = await draftService.getOrCreateCollectingDraft(userId);

    try {
      if (event.type === 'message' && event.message.type === 'image') {
        await imageService.saveLineImageToDraft({
          draftId: draft.id,
          lineUserId: event.source.userId,
          lineMessageId: event.message.id
        });
        await lineClient.api.replyMessage({
          replyToken: event.replyToken,
          messages: [{ type: 'text', text: 'รับรูปแล้ว ส่งรูปเพิ่มหรือส่ง Location ได้เลย' }]
        });
      }

      if (event.type === 'message' && event.message.type === 'location') {
        await draftService.setLocation(draft.id, {
          title: event.message.title,
          address: event.message.address,
          latitude: event.message.latitude,
          longitude: event.message.longitude
        });
        await lineClient.api.replyMessage({
          replyToken: event.replyToken,
          messages: [{ type: 'text', text: 'บันทึกสถานที่แล้ว พิมพ์ "สร้างโพส" เพื่อให้ AI ช่วยเขียน' }]
        });
      }

      if (event.type === 'message' && event.message.type === 'text') {
        if (event.message.text.trim() !== CREATE_POST_COMMAND) return;
        const images = await draftImageRepository.listByDraftId(draft.id);
        if (images.length === 0) {
          await lineClient.api.replyMessage({
            replyToken: event.replyToken,
            messages: [{ type: 'text', text: 'ยังไม่มีรูปในดราฟต์ กรุณาส่งรูปก่อน' }]
          });
          return;
        }

        const generated = await geminiService.generateThaiCaption(
          images.map((item) => item.url),
          draft.location
        );
        await draftRepository.setAICaption(draft.id, generated);
        const flex = flexMessageService.buildPreview({
          draftId: draft.id,
          imageUrls: images.map((i) => i.url),
          aiCaption: generated
        });
        await lineClient.api.replyMessage({
          replyToken: event.replyToken,
          messages: [flex as never]
        });
      }

      if (event.type === 'postback') {
        const payload = parsePostback(event.postback.data);
        if (!payload.draftId || !payload.action) return;

        if (payload.action === 'cancel_post') {
          await draftRepository.updateStatus(payload.draftId, 'failed');
          await lineClient.api.replyMessage({
            replyToken: event.replyToken,
            messages: [{ type: 'text', text: 'ยกเลิกโพสต์แล้ว' }]
          });
        }

        if (payload.action === 'confirm_post') {
          const activeDraft = await draftRepository.getActiveDraft(userId);
          if (!activeDraft || activeDraft.id !== payload.draftId || !activeDraft.aiCaption) return;
          const images = await draftImageRepository.listByDraftId(activeDraft.id);
          const caption = `${activeDraft.aiCaption.title}\n\n${activeDraft.aiCaption.caption}\n\n${activeDraft.aiCaption.hashtags.join(' ')}`;

          try {
            await draftRepository.updateStatus(activeDraft.id, 'confirmed');
            const fbPostId = await facebookPostingService.publishPost({
              caption,
              imageUrls: images.map((item) => item.url)
            });
            await draftRepository.updateStatus(activeDraft.id, 'posted');
            await postLogRepository.createLog({
              draftId: activeDraft.id,
              status: 'success',
              message: 'Facebook post created',
              metadata: { facebookPostId: fbPostId }
            });
            await lineClient.api.replyMessage({
              replyToken: event.replyToken,
              messages: [{ type: 'text', text: `โพสต์สำเร็จแล้ว: ${fbPostId}` }]
            });
          } catch (error) {
            await draftRepository.updateStatus(activeDraft.id, 'failed');
            await postLogRepository.createLog({
              draftId: activeDraft.id,
              status: 'failed',
              message: 'Facebook post failed',
              metadata: { error: error instanceof Error ? error.message : 'unknown' }
            });
            throw error;
          }
        }
      }

      if (event.webhookEventId) {
        await webhookEventRepository.markProcessed(event.webhookEventId);
      }
    } catch (error) {
      logger.error({ error, event }, 'Failed to process LINE event');
      throw error;
    }
  }
};
