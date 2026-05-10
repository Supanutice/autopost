import { env } from '../config/env';
import { supabase } from './supabaseClient';

export const storageClient = {
  async uploadBuffer(path: string, buffer: Buffer, contentType: string): Promise<string> {
    const { error } = await supabase.storage.from(env.SUPABASE_STORAGE_BUCKET).upload(path, buffer, {
      contentType,
      upsert: false
    });
    if (error) {
      throw error;
    }

    const {
      data: { publicUrl }
    } = supabase.storage.from(env.SUPABASE_STORAGE_BUCKET).getPublicUrl(path);
    return publicUrl;
  }
};
