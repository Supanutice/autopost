import { supabase } from '../integrations/supabaseClient';

export interface DraftImageRow {
  id: string;
  draft_id: string;
  url: string;
  line_message_id: string;
  created_at: string;
}

export const draftImageRepository = {
  async addImage(draftId: string, url: string, lineMessageId: string): Promise<void> {
    const { error } = await supabase
      .from('draft_images')
      .insert({ draft_id: draftId, url, line_message_id: lineMessageId });
    if (error) throw error;
  },

  async listByDraftId(draftId: string): Promise<DraftImageRow[]> {
    const { data, error } = await supabase
      .from('draft_images')
      .select('id,draft_id,url,line_message_id,created_at')
      .eq('draft_id', draftId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data as DraftImageRow[]) ?? [];
  },

  async hasMessageId(lineMessageId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('draft_images')
      .select('id')
      .eq('line_message_id', lineMessageId)
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return Boolean(data);
  }
};
