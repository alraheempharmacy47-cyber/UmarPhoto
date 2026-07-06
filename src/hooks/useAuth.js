import { useEffect, useState } from 'react';
import { getSession, onAuthStateChange, isAuthorizedAdmin } from '../services/authService.js';

/**
 * Tracks the current Supabase session and whether that user is an
 * authorized admin (present in the `admins` table). Used to guard
 * the /admin routes.
 */
export function useAuth() {
  const [session, setSession] = useState(undefined); // undefined = loading, null = signed out
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const currentSession = await getSession();
      if (!mounted) return;
      setSession(currentSession);
      if (currentSession) setIsAdmin(await isAuthorizedAdmin());
      setChecking(false);
    }
    init();

    const unsubscribe = onAuthStateChange(async (newSession) => {
      setSession(newSession);
      setIsAdmin(newSession ? await isAuthorizedAdmin() : false);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return { session, isAdmin, checking, isSignedIn: !!session };
}
