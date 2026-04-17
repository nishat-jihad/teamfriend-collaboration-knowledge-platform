import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@shared/types';
interface AppState {
  currentUser: User | null;
  isAuthed: boolean;
  login: (user: User) => void;
  logout: () => void;
  completeOnboarding: (user: User) => void;
}
export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentUser: null,
      isAuthed: false,
      login: (user) => set({ currentUser: user, isAuthed: true }),
      logout: () => set({ currentUser: null, isAuthed: false }),
      completeOnboarding: (user) => set({ currentUser: user }),
    }),
    { name: 'teamfriend-storage' }
  )
);