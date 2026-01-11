
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  attachment?: string;
}

export enum AppState {
  LANDING = 'LANDING',
  CHAT = 'CHAT'
}
