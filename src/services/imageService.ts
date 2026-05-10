import { storageClient } from '../integrations/storageClient';
import { lineClient } from '../integrations/lineClient';
import { draftImageRepository } from '../repositories/draftImageRepository';

export const imageService = {
  async saveLineImageToDraft(params: {
    draftId: string;
    lineUserId: string;
    lineMessageId: string;
  }): Promise<string> {
    const exists = await draftImageRepository.hasMessageId(params.lineMessageId);
    if (exists) {
      const images = await draftImageRepository.listByDraftId(params.draftId);
      const found = images.find((item) => item.line_message_id === params.lineMessageId);
      if (!found) {
        throw new Error('Duplicate LINE image detected but not found in draft');
      }
      return found.url;
    }

    const buffer = await lineClient.downloadMessageContent(params.lineMessageId);
    const path = `line-users/${params.lineUserId}/drafts/${params.draftId}/${params.lineMessageId}.jpg`;
    const url = await storageClient.uploadBuffer(path, buffer, 'image/jpeg');
    await draftImageRepository.addImage(params.draftId, url, params.lineMessageId);
    return url;
  }
};
