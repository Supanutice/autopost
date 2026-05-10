export type DraftStatus = 'collecting' | 'generated' | 'confirmed' | 'posted' | 'failed';

export interface LocationPayload {
  title?: string;
  address?: string;
  latitude: number;
  longitude: number;
}

export interface AICaption {
  title: string;
  caption: string;
  hashtags: string[];
}

export interface DraftImage {
  id: string;
  draftId: string;
  url: string;
  lineMessageId: string;
  createdAt: string;
}

export interface DraftPost {
  id: string;
  userId: string;
  status: DraftStatus;
  aiCaption: AICaption | null;
  location: LocationPayload | null;
  createdAt: string;
  updatedAt: string;
}
