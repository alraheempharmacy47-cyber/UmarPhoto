import { supabase } from './supabaseClient.js';

/** Signs an admin in with email + password via Supabase Auth. */
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.session;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

/** Subscribes to auth state changes; returns an unsubscribe function. */
export function onAuthStateChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

/**
 * Confirms the signed-in user is listed in the `admins` table.
 * Supabase Auth alone only proves identity — this proves authorization.
 */
export async function isAuthorizedAdmin() {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) return false;
  const { data, error } = await supabase
    .from('admins')
    .select('id')
    .eq('user_id', userData.user.id)
    .maybeSingle();
  if (error) return false;
  return !!data;
}
