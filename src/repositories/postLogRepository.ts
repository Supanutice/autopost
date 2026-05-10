import { supabase } from '../integrations/supabaseClient';

export const postLogRepository = {
  async createLog(params: {
    draftId: string;
    status: 'success' | 'failed';
    message: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    const { error } = await supabase.from('post_logs').insert({
      draft_id: params.draftId,
      status: params.status,
      message: params.message,
      metadata: params.metadata ?? {}
    });
    if (error) throw error;
  }
};
