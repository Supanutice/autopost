import type { DraftPost, LocationPayload } from '../types/domain';
import { draftRepository } from '../repositories/draftRepository';

export const draftService = {
  async getOrCreateCollectingDraft(userId: string): Promise<DraftPost> {
    const existing = await draftRepository.getActiveDraft(userId);
    if (existing && existing.status !== 'posted' && existing.status !== 'failed') {
      return existing;
    }
    return draftRepository.createDraft(userId);
  },

  async setLocation(draftId: string, location: LocationPayload): Promise<void> {
    await draftRepository.setLocation(draftId, location);
  }
};
