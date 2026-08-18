import type { Session, User } from "@supabase/supabase-js";
import { create } from "zustand";

import { supabase } from "../../../services/supabase";

type AuthCredentials = {
  email: string;
  password: string;
};

type AuthStore = {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: AuthCredentials) => Promise<void>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
};

const getAuthState = (session: Session | null) => ({
  session,
  user: session?.user ?? null,
  isAuthenticated: Boolean(session?.user),
});

const clearedAuthState = getAuthState(null);

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  session: null,
  isAuthenticated: false,
  loading: true,

  login: async ({ email, password }) => {
    set({ loading: true });

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      set({
        ...getAuthState(data.session),
      });
    } finally {
      set({ loading: false });
    }
  },

  logout: async () => {
    set({ loading: true });

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      set({
        ...clearedAuthState,
      });
    } finally {
      set({ loading: false });
    }
  },

  checkSession: async () => {
    set({ loading: true });

    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        throw error;
      }

      set({
        ...getAuthState(data.session),
      });
    } catch (error) {
      set({
        ...clearedAuthState,
      });

      throw error;
    } finally {
      set({ loading: false });
    }
  },
}));

supabase.auth.onAuthStateChange((_event, session) => {
  useAuthStore.setState({
    ...getAuthState(session),
    loading: false,
  });
});

void useAuthStore.getState().checkSession().catch(() => undefined);
