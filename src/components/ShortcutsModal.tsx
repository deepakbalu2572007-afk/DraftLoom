import React from 'react';
import { X } from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';

const SHORTCUTS: Array<[string, string]> = [
  ['Move / Scale / Hand', 'V / K / H'],
  ['Frame / Section', 'F / Shift+S'],
  ['Rectangle / Ellipse / Line / Arrow', 'R / O / L / Shift+L'],
  ['Pen / Pencil', 'P / Shift+P'],
  ['Text / Comment', 'T / C'],
  ['Quick Actions Palette', 'Ctrl+K'],
  ['Toggle Auto Layout', 'Shift+A'],
  ['Group / Ungroup', 'Ctrl+G / Ctrl+Shift+G'],
  ['Frame Selection', 'Ctrl+Alt+G'],
  ['Create Component', 'Ctrl+Alt+K'],
  ['Zoom to Fit / Selection', 'Shift+1 / Shift+2'],
  ['Toggle Dev Mode', 'Shift+D'],
  ['Toggle UI / Zen Mode', 'Ctrl+\\'],
  ['Measure Distances', 'Hold Alt + Hover'],
  ['Undo / Redo', 'Ctrl+Z / Ctrl+Shift+Z'],
  ['Duplicate / Delete', 'Ctrl+D / Del'],
];

export const ShortcutsModal: React.FC = () => {
  const { shortcutsModalOpen, setShortcutsModalOpen } = useEditorStore();
  if (!shortcutsModalOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/35 z-50 flex items-center justify-center"
      onClick={() => setShortcutsModalOpen(false)}
    >
      <div
        className="figma-popover w-[420px] p-4 border border-[var(--border-panel)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-2.5 border-b border-[var(--border-subtle)]">
          <span className="text-[13px] font-semibold">Keyboard Shortcuts</span>
          <button
            onClick={() => setShortcutsModalOpen(false)}
            className="p-1 rounded hover:bg-[var(--bg-surface-hover)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="py-2 max-h-[380px] overflow-y-auto divide-y divide-[var(--border-subtle)]">
          {SHORTCUTS.map(([label, keys]) => (
            <div key={label} className="flex items-center justify-between py-1.5 text-[11px]">
              <span>{label}</span>
              <span className="px-1.5 py-0.5 rounded bg-[var(--bg-input)] text-[10px] font-mono">
                {keys}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
