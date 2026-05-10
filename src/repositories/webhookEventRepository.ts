import { supabase } from '../integrations/supabaseClient';

export const webhookEventRepository = {
  async isProcessed(lineEventId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('webhook_events')
      .select('line_event_id')
      .eq('line_event_id', lineEventId)
      .maybeSingle();
    if (error) throw error;
    return Boolean(data);
  },

  async markProcessed(lineEventId: string): Promise<void> {
    const { error } = await supabase.from('webhook_events').insert({ line_event_id: lineEventId });
    if (error && error.code !== '23505') throw error;
  }
};
