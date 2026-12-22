import { create } from 'zustand';
import { getMe, logout as apiLogout, type User } from './auth';

interface SessionState {
  user: User | null;
  loaded: boolean; // false until we've asked the server once
  refresh: () => Promise<void>;
  setUser: (user: User | null) => void;
  signOut: () => Promise<void>;
}

// Who is signed in, available to every component (not saved in the browser:
// the httpOnly cookie is the real session, this just remembers the answer)
export const useSession = create<SessionState>((set) => ({
  user: null,
  loaded: false,
  refresh: async () => {
    try {
      set({ user: await getMe(), loaded: true });
    } catch {
      set({ user: null, loaded: true });
    }
  },
  setUser: (user) => set({ user, loaded: true }),
  signOut: async () => {
    await apiLogout();
    set({ user: null });
  },
}));