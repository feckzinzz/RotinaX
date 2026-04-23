/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import LoadingScreen from './components/LoadingScreen';
import { User } from '@supabase/supabase-js';
import { Toaster } from 'sonner';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Force splash for 2 seconds (faster)
    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 2000);

    // Ensure dark mode is applied 
    document.documentElement.classList.add('dark');

    // Check initial session with timeout protection
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user ?? null);
      } catch (error) {
        console.error('Auth error:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
      clearTimeout(splashTimer);
    };
  }, []);

  if (showSplash || loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans antialiased">
      {!user ? (
        <Auth />
      ) : (
        <Dashboard user={user} />
      )}
      <Toaster position="top-center" richColors />
    </div>
  );
}
