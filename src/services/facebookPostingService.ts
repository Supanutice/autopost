import { facebookClient } from '../integrations/facebookClient';
import { retry } from '../utils/retry';

export const facebookPostingService = {
  async publishPost(params: { caption: string; imageUrls: string[] }): Promise<string> {
    await retry(() => facebookClient.validateToken(), 2, 500);
    const mediaIds: string[] = [];
    for (const imageUrl of params.imageUrls) {
      const mediaId = await retry(() => facebookClient.uploadUnpublishedPhoto(imageUrl), 3, 800);
      mediaIds.push(mediaId);
    }
    return retry(() => facebookClient.createFeedPost(params.caption, mediaIds), 3, 1000);
  }
};
