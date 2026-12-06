'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function ScopeComparisonPage() {
  const params = useParams();
  const router = useRouter();
  const requestId = (params.reqId as string) || (params.requestId as string) || '';

  useEffect(() => {
    if (requestId) {
      router.replace(`/requests/${requestId}`);
    }
  }, [requestId, router]);

  return (
    <div className="py-24 text-center">
      <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
      <p className="text-xs text-slate-500 font-semibold">Redirecting to AI Scope Comparison...</p>
    </div>
  );
}
