'use client';

import { useDemo } from '@/lib/demo/store';

export function Toast() {
  const { toast } = useDemo();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center"
    >
      {toast && (
        <p
          key={toast.id}
          className={`max-w-md rounded-lg px-4 py-3 font-medium text-white shadow-lg ${
            toast.tone === 'danger' ? 'bg-danger' : 'bg-ink'
          }`}
        >
          {toast.text}
        </p>
      )}
    </div>
  );
}
