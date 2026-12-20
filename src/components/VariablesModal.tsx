import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';

export const VariablesModal: React.FC = () => {
  const {
    variablesModalOpen,
    setVariablesModalOpen,
    variables,
    addVariable,
    updateVariable,
    deleteVariable,
  } = useEditorStore();

  const [newName, setNewName] = useState('');

  if (!variablesModalOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/35 z-50 flex items-center justify-center"
      onClick={() => setVariablesModalOpen(false)}
    >
      <div
        className="figma-popover w-[520px] max-h-[480px] flex flex-col overflow-hidden border border-[var(--border-panel)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
          <span className="text-[13px] font-semibold">Local Variables — Colors</span>
          <button
            onClick={() => setVariablesModalOpen(false)}
            className="p-1 rounded hover:bg-[var(--bg-surface-hover)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-[1fr_110px_110px_32px] gap-2 px-4 py-2 text-[10px] font-semibold text-[var(--text-secondary)] border-b border-[var(--border-subtle)]">
          <span>Name</span>
          <span>Light Mode</span>
          <span>Dark Mode</span>
          <span />
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
          {variables.map((v) => (
            <div
              key={v.id}
              className="grid grid-cols-[1fr_110px_110px_32px] gap-2 items-center px-4 py-2"
            >
              <input
                value={v.name}
                onChange={(e) => updateVariable(v.id, { name: e.target.value })}
                className="figma-input px-2"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={v.light}
                  onChange={(e) => updateVariable(v.id, { light: e.target.value })}
                  className="w-5 h-5 rounded border border-[var(--border-panel)] cursor-pointer p-0 bg-transparent"
                />
                <span className="text-[10px] uppercase">{v.light}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={v.dark}
                  onChange={(e) => updateVariable(v.id, { dark: e.target.value })}
                  className="w-5 h-5 rounded border border-[var(--border-panel)] cursor-pointer p-0 bg-transparent"
                />
                <span className="text-[10px] uppercase">{v.dark}</span>
              </div>
              <button
                onClick={() => deleteVariable(v.id)}
                className="p-1 rounded text-[var(--text-secondary)] hover:text-red-500 hover:bg-[var(--bg-surface-hover)]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newName.trim()) return;
            addVariable({ name: newName.trim(), light: '#0D99FF', dark: '#0C8CE9' });
            setNewName('');
          }}
          className="flex items-center gap-2 px-4 py-3 border-t border-[var(--border-subtle)]"
        >
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New token name (e.g. brand/secondary)"
            className="figma-input flex-1 h-7 px-2.5"
          />
          <button
            type="submit"
            className="flex items-center gap-1 px-3 h-7 rounded-[6px] bg-[#0D99FF] hover:bg-[#0B8CE9] text-white text-[11px] font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </form>
      </div>
    </div>
  );
};
