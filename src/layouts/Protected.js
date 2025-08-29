import { useEffect } from 'react';
import { Redirect, useLocation } from 'react-router-dom';
import { useAuth } from '../slices/authSlice.js';

export default function Protected({ children }) {
  const { user, loading, hydrate } = useAuth();
  const loc = useLocation();

  useEffect(() => { if (loading) hydrate(); }, [loading]);

  if (loading) return <div className="p-8">Loading…</div>;
  if (!user) return <Redirect to="/login" state={{ from: loc }} replace />;

  return children;
}