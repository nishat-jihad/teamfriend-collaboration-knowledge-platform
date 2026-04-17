export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export interface User {
  id: string;
  email: string;
  name: string;
  skills: string[];
  domain: string;
  onboarded: boolean;
}
export interface PollOption {
  id: string;
  text: string;
  votes: string[]; // User IDs
}
export interface Message {
  id: string;
  userId: string;
  userName: string;
  text: string;
  ts: number;
  mentions?: string[];
  fileAttachment?: {
    name: string;
    content: string; // Mock content
    type: string;
  };
  isPoll?: boolean;
  pollOptions?: PollOption[];
}
export interface Community {
  id: string;
  name: string;
  description: string;
  memberIds: string[];
}
export interface DiaryEntry {
  id: string;
  userId: string;
  type: 'code' | 'text';
  title: string;
  subtitle?: string;
  content: string;
  language?: string;
  createdAt: number;
}