import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#FFFFFF',
          color: '#046307',
          fontWeight: '700',
          fontSize: '16px',
        }}
      >
        Loading Clima Closet...
      </div>
    );
  }

  return session ? <Dashboard session={session} /> : <Landing />;
}