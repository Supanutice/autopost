import type { AICaption, DraftPost, LocationPayload } from '../types/domain';
import { supabase } from '../integrations/supabaseClient';

const draftSelect = 'id,user_id,status,ai_caption,location,created_at,updated_at';

const mapDraft = (row: Record<string, unknown>): DraftPost => ({
  id: row.id as string,
  userId: row.user_id as string,
  status: row.status as DraftPost['status'],
  aiCaption: (row.ai_caption as AICaption | null) ?? null,
  location: (row.location as LocationPayload | null) ?? null,
  createdAt: row.created_at as string,
  updatedAt: row.updated_at as string
});

export const draftRepository = {
  async getActiveDraft(userId: string): Promise<DraftPost | null> {
    const { data, error } = await supabase
      .from('draft_posts')
      .select(draftSelect)
      .eq('user_id', userId)
      .in('status', ['collecting', 'generated'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data ? mapDraft(data as Record<string, unknown>) : null;
  },

  async createDraft(userId: string): Promise<DraftPost> {
    const { data, error } = await supabase
      .from('draft_posts')
      .insert({ user_id: userId, status: 'collecting' })
      .select(draftSelect)
      .single();
    if (error || !data) throw error ?? new Error('Create draft failed');
    return mapDraft(data as Record<string, unknown>);
  },

  async setLocation(draftId: string, location: LocationPayload): Promise<void> {
    const { error } = await supabase
      .from('draft_posts')
      .update({ location, updated_at: new Date().toISOString() })
      .eq('id', draftId);
    if (error) throw error;
  },

  async setAICaption(draftId: string, aiCaption: AICaption): Promise<void> {
    const { error } = await supabase
      .from('draft_posts')
      .update({ ai_caption: aiCaption, status: 'generated', updated_at: new Date().toISOString() })
      .eq('id', draftId);
    if (error) throw error;
  },

  async updateStatus(draftId: string, status: DraftPost['status']): Promise<void> {
    const { error } = await supabase
      .from('draft_posts')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', draftId);
    if (error) throw error;
  }
};
