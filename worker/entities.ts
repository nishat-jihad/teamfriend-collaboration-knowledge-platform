import { IndexedEntity } from "./core-utils";
import type { User, Message, Community, DiaryEntry } from "@shared/types";
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { 
    id: "", email: "", name: "", skills: [], domain: "", onboarded: false 
  };
}
export interface ChatState {
  id: string;
  messages: Message[];
}
export class ChatEntity extends IndexedEntity<ChatState> {
  static readonly entityName = "chat";
  static readonly indexName = "chats";
  static readonly initialState: ChatState = { id: "", messages: [] };
  async addMessage(msg: Message): Promise<Message> {
    await this.mutate(s => ({ ...s, messages: [...s.messages, msg] }));
    return msg;
  }
  async votePoll(messageId: string, optionId: string, userId: string): Promise<void> {
    await this.mutate(s => ({
      ...s,
      messages: s.messages.map(m => {
        if (m.id !== messageId || !m.isPoll || !m.pollOptions) return m;
        return {
          ...m,
          pollOptions: m.pollOptions.map(opt => {
            const votes = opt.votes.filter(v => v !== userId);
            if (opt.id === optionId) votes.push(userId);
            return { ...opt, votes };
          })
        };
      })
    }));
  }
}
export class CommunityEntity extends IndexedEntity<Community> {
  static readonly entityName = "community";
  static readonly indexName = "communities";
  static readonly initialState: Community = { id: "", name: "", description: "", memberIds: [] };
  static seedData: Community[] = [
    { id: "pm-ops", name: "PM & Ops", description: "Project management and operations", memberIds: [] },
    { id: "coder", name: "Coder", description: "Software development and engineering", memberIds: [] },
    { id: "finance", name: "Finance", description: "Accounting and financial planning", memberIds: [] },
    { id: "field-prod", name: "Field & Prod", description: "On-site operations and production", memberIds: [] },
    { id: "seo-mktg", name: "SEO & Mktg", description: "Marketing and search optimization", memberIds: [] },
    { id: "ui-ux", name: "UI/UX", description: "Design and user experience", memberIds: [] },
    { id: "legal", name: "Legal", description: "Legal and compliance", memberIds: [] },
    { id: "data", name: "Data", description: "Data science and analytics", memberIds: [] },
  ];
}
export interface DiaryState {
  userId: string;
  entries: DiaryEntry[];
}
export class DiaryEntity extends IndexedEntity<DiaryState> {
  static readonly entityName = "diary";
  static readonly indexName = "diaries";
  static readonly initialState: DiaryState = { userId: "", entries: [] };
  async addEntry(entry: DiaryEntry): Promise<DiaryEntry> {
    await this.mutate(s => ({ ...s, entries: [entry, ...s.entries] }));
    return entry;
  }
  async deleteEntry(entryId: string): Promise<void> {
    await this.mutate(s => ({ ...s, entries: s.entries.filter(e => e.id !== entryId) }));
  }
}