
export interface Character {
  id: string;
  name: string;
  title: string;
  avatar: string;
  color: string;
  systemPrompt: string;
  isCustom?: boolean;
  faction?: string;
}

export interface Message {
  id:string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  characterId?: string;
  timestamp: number;
}

export interface Session {
  id: string;
  name: string;
  mode: '1on1' | 'group';
  characterIds: string[];
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface Usage {
  requests: number;
  tokens: number;
  cost: number;
}

export interface Limits {
  maxRequests: number;
  maxTokens: number;
  maxCost: number;
}

export enum View {
  Welcome = 'welcome',
  Setup = 'setup',
  Chat = 'chat',
  LiveChat = 'livechat',
}

export type SidebarType = 'history' | 'settings' | null;