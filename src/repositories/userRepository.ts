import { supabase } from '../integrations/supabaseClient';

export const userRepository = {
  async upsertByLineUserId(lineUserId: string): Promise<string> {
    const { data, error } = await supabase
      .from('users')
      .upsert({ line_user_id: lineUserId }, { onConflict: 'line_user_id' })
      .select('id')
      .single();
    if (error || !data) {
      throw error ?? new Error('Failed to upsert user');
    }
    return data.id as string;
  }
};
