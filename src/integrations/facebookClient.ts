import axios, { AxiosError } from 'axios';

import { env } from '../config/env';
import { ExternalServiceError } from '../utils/errors';

const baseUrl = `https://graph.facebook.com/${env.FACEBOOK_GRAPH_API_VERSION}`;

export const facebookClient = {
  async validateToken(): Promise<void> {
    try {
      await axios.get(`${baseUrl}/me`, {
        params: { access_token: env.FACEBOOK_PAGE_ACCESS_TOKEN },
        timeout: 10000
      });
    } catch (error) {
      const axiosError = error as AxiosError;
      throw new ExternalServiceError('Facebook token is invalid or expired', axiosError.response?.data);
    }
  },

  async uploadUnpublishedPhoto(imageUrl: string): Promise<string> {
    try {
      const response = await axios.post(
        `${baseUrl}/${env.FACEBOOK_PAGE_ID}/photos`,
        null,
        {
          params: {
            url: imageUrl,
            published: false,
            access_token: env.FACEBOOK_PAGE_ACCESS_TOKEN
          },
          timeout: 25000
        }
      );
      return response.data.id as string;
    } catch (error) {
      const axiosError = error as AxiosError;
      throw new ExternalServiceError('Facebook unpublished photo upload failed', axiosError.response?.data);
    }
  },

  async createFeedPost(caption: string, mediaIds: string[]): Promise<string> {
    const attachedMedia = mediaIds.map((media_fbid) => ({ media_fbid }));
    try {
      const response = await axios.post(
        `${baseUrl}/${env.FACEBOOK_PAGE_ID}/feed`,
        null,
        {
          params: {
            message: caption,
            attached_media: JSON.stringify(attachedMedia),
            access_token: env.FACEBOOK_PAGE_ACCESS_TOKEN
          },
          timeout: 20000
        }
      );
      return response.data.id as string;
    } catch (error) {
      const axiosError = error as AxiosError;
      throw new ExternalServiceError('Facebook feed post creation failed', axiosError.response?.data);
    }
  }
};
