// components/RouteGuard.js
'use client';

import { useUser } from '@/context/UserContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function RouteGuard({ children, requireAuth = false, requireUnauth = false }) {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (requireAuth && !user) {
        router.push('/login');
      } else if (requireUnauth && user) {
        router.push('/');
      }
    }
  }, [user, loading, requireAuth, requireUnauth, router]);

  if (loading) {
    return (
      <div className="flex-center py-80">
        <div className="spinner-border text-main-600" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if ((requireAuth && !user) || (requireUnauth && user)) {
    return null;
  }

  return children;
}