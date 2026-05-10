import axios from 'axios';
import { messagingApi } from '@line/bot-sdk';

import { env } from '../config/env';

const lineApiClient = new messagingApi.MessagingApiClient({
  channelAccessToken: env.LINE_CHANNEL_ACCESS_TOKEN
});

export const lineClient = {
  api: lineApiClient,
  async downloadMessageContent(messageId: string): Promise<Buffer> {
    const response = await axios.get(
      `https://api-data.line.me/v2/bot/message/${messageId}/content`,
      {
        responseType: 'arraybuffer',
        headers: {
          Authorization: `Bearer ${env.LINE_CHANNEL_ACCESS_TOKEN}`
        }
      }
    );
    return Buffer.from(response.data);
  }
};
