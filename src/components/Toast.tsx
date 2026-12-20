import React from 'react';
import { useAppStore } from '../store/useAppStore';

export const Toast: React.FC = () => {
  const { toasts } = useAppStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 z-[60] pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="px-3.5 py-2 rounded-[8px] bg-[#1E1E1E] text-white text-[11.5px] font-medium shadow-xl border border-white/10"
        >
          {t.text}
        </div>
      ))}
    </div>
  );
};
