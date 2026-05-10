import type { AICaption } from '../types/domain';

export interface PreviewPayload {
  draftId: string;
  imageUrls: string[];
  aiCaption: AICaption;
}

export const flexMessageService = {
  buildPreview(payload: PreviewPayload): Record<string, unknown> {
    const hashtagText = payload.aiCaption.hashtags.join(' ');
    return {
      type: 'flex',
      altText: `พรีวิวโพสต์: ${payload.aiCaption.title}`,
      contents: {
        type: 'bubble',
        hero: {
          type: 'image',
          url: payload.imageUrls[0],
          size: 'full',
          aspectRatio: '20:13',
          aspectMode: 'cover'
        },
        body: {
          type: 'box',
          layout: 'vertical',
          spacing: 'md',
          contents: [
            { type: 'text', text: payload.aiCaption.title, weight: 'bold', size: 'lg', wrap: true },
            { type: 'text', text: payload.aiCaption.caption, wrap: true, size: 'sm', color: '#333333' },
            { type: 'text', text: hashtagText, wrap: true, size: 'sm', color: '#1B74E4' }
          ]
        },
        footer: {
          type: 'box',
          layout: 'vertical',
          spacing: 'sm',
          contents: [
            {
              type: 'button',
              style: 'primary',
              color: '#00B900',
              action: {
                type: 'postback',
                label: 'Confirm Post',
                data: `action=confirm_post&draftId=${payload.draftId}`
              }
            },
            {
              type: 'button',
              style: 'secondary',
              action: {
                type: 'postback',
                label: 'Cancel',
                data: `action=cancel_post&draftId=${payload.draftId}`
              }
            }
          ]
        }
      }
    };
  }
};
