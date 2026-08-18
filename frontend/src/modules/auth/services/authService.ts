import type { Session, User } from "@supabase/supabase-js";

import { supabase } from "../../../services/supabase";

type SignInResult = {
  user: User;
  session: Session;
};

export const signIn = async (
  email: string,
  password: string
): Promise<SignInResult> => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  if (!data.user || !data.session) {
    throw new Error("Unable to create an authenticated session.");
  }

  return {
    user: data.user,
    session: data.session,
  };
};

export const signOut = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
};

export const requestPasswordReset = async (
  email: string,
  redirectTo: string
): Promise<void> => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo,
  });

  if (error) {
    throw error;
  }
};

export const updatePassword = async (password: string): Promise<void> => {
  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    throw error;
  }
};

export const getSession = async (): Promise<Session | null> => {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  return data.session;
};

export const getCurrentUser = async (): Promise<User | null> => {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  return data.user;
};

export const authService = {
  signIn,
  signOut,
  requestPasswordReset,
  updatePassword,
  getSession,
  getCurrentUser,
};
