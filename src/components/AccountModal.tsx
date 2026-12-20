import React, { useState } from 'react';
import { LogOut, Moon, Sun, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const COLORS = ['#0D99FF', '#9747FF', '#14AE5C', '#F24822', '#EC4899', '#F59E0B', '#111827'];

export const AccountModal: React.FC = () => {
  const {
    accountModalOpen,
    setAccountModalOpen,
    currentUser,
    updateProfile,
    signOut,
    theme,
    toggleTheme,
  } = useAppStore();

  const [name, setName] = useState(currentUser?.name || '');
  const [role, setRole] = useState(currentUser?.role || 'Product Designer');

  if (!accountModalOpen || !currentUser) return null;

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
      onClick={() => setAccountModalOpen(false)}
    >
      <div
        className="figma-popover w-full max-w-[440px] border border-[var(--border-panel)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border-subtle)]">
          <span className="text-[13px] font-semibold">Account settings</span>
          <button
            onClick={() => setAccountModalOpen(false)}
            className="p-1 rounded hover:bg-[var(--bg-surface-hover)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3.5">
            <div
              className="w-12 h-12 rounded-full text-white text-[18px] font-bold flex items-center justify-center shrink-0"
              style={{ background: currentUser.avatarColor }}
            >
              {currentUser.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="text-[14px] font-semibold">{currentUser.name}</div>
              <div className="text-[11.5px] text-[var(--text-secondary)]">{currentUser.email}</div>
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#0D99FF]/15 text-[#0D99FF]">
                {currentUser.plan} Plan
              </span>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
                Display name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="figma-input w-full h-8 px-2.5"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1">
                Role
              </label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="figma-input w-full h-8 px-2.5"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[var(--text-secondary)] mb-1.5">
                Avatar color
              </label>
              <div className="flex items-center gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => updateProfile({ avatarColor: c })}
                    className={`w-6 h-6 rounded-full transition-transform ${
                      currentUser.avatarColor === c ? 'ring-2 ring-offset-2 ring-[#0D99FF] scale-110' : ''
                    }`}
                    style={{ background: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 px-3 h-8 rounded-[6px] border border-[var(--border-panel)] hover:bg-[var(--bg-surface-hover)] text-[11.5px]"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
            <button
              onClick={() => {
                updateProfile({ name: name.trim() || currentUser.name, role: role.trim() || currentUser.role });
                setAccountModalOpen(false);
              }}
              className="px-4 h-8 rounded-[6px] bg-[#0D99FF] hover:bg-[#0B8CE9] text-white text-[11.5px] font-medium"
            >
              Save changes
            </button>
          </div>
        </div>

        <div className="px-5 py-3 bg-[var(--bg-input)] border-t border-[var(--border-subtle)] flex items-center justify-between">
          <span className="text-[11px] text-[var(--text-secondary)]">Signed in locally</span>
          <button
            onClick={signOut}
            className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#F24822] hover:underline"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
};
