'use client';

import { useEffect } from 'react';
import { useSession } from '@/lib/session-store';

// Asks the server "who's signed in?" once when the shop loads
export function SessionInit() {
  const refresh = useSession((s) => s.refresh);
  useEffect(() => {
    refresh();
  }, [refresh]);
  return null;
}