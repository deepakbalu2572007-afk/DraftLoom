import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';
import { FRAME_PRESETS } from '../types/scene';

interface ActionItem {
  id: string;
  label: string;
  shortcut?: string;
  run: () => void;
}

export const CommandPalette: React.FC = () => {
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    setTool,
    toggleTheme,
    toggleRulers,
    togglePixelGrid,
    toggleUI,
    fitToScreen,
    fitToSelection,
    groupSelected,
    ungroupSelected,
    frameSelection,
    createComponentFromSelected,
    setVariablesModalOpen,
    setShortcutsModalOpen,
    createNode,
    viewport,
    mode,
    setMode,
    duplicateSelected,
    deleteSelected,
    selectedIds,
    toggleAutoLayout,
  } = useEditorStore();

  const [query, setQuery] = useState('');

  const actions = useMemo<ActionItem[]>(() => {
    const base: ActionItem[] = [
      { id: 'move', label: 'Move Tool', shortcut: 'V', run: () => setTool('move') },
      { id: 'scale', label: 'Scale Tool', shortcut: 'K', run: () => setTool('scale') },
      { id: 'frame', label: 'Frame Tool', shortcut: 'F', run: () => setTool('frame') },
      { id: 'rect', label: 'Rectangle', shortcut: 'R', run: () => setTool('rectangle') },
      { id: 'ellipse', label: 'Ellipse', shortcut: 'O', run: () => setTool('ellipse') },
      { id: 'line', label: 'Line', shortcut: 'L', run: () => setTool('line') },
      { id: 'arrow', label: 'Arrow', shortcut: '⇧L', run: () => setTool('arrow') },
      { id: 'star', label: 'Star', run: () => setTool('star') },
      { id: 'pen', label: 'Pen Vector Tool', shortcut: 'P', run: () => setTool('pen') },
      { id: 'pencil', label: 'Pencil Freehand', shortcut: '⇧P', run: () => setTool('pencil') },
      { id: 'text', label: 'Text Tool', shortcut: 'T', run: () => setTool('text') },
      { id: 'comment', label: 'Add Comment', shortcut: 'C', run: () => setTool('comment') },
      { id: 'fit', label: 'Zoom to Fit', shortcut: '⇧1', run: fitToScreen },
      { id: 'fitsel', label: 'Zoom to Selection', shortcut: '⇧2', run: fitToSelection },
      { id: 'autolayout', label: 'Toggle Auto Layout on Selection', shortcut: '⇧A', run: () => selectedIds[0] && toggleAutoLayout(selectedIds[0]) },
      { id: 'group', label: 'Group Selection', shortcut: '⌘G', run: groupSelected },
      { id: 'ungroup', label: 'Ungroup Selection', shortcut: '⇧⌘G', run: ungroupSelected },
      { id: 'framesel', label: 'Frame Selection', shortcut: '⌥⌘G', run: frameSelection },
      { id: 'component', label: 'Create Component', shortcut: '⌥⌘K', run: createComponentFromSelected },
      { id: 'dup', label: 'Duplicate Selected', shortcut: '⌘D', run: duplicateSelected },
      { id: 'del', label: 'Delete Selected', shortcut: 'Del', run: deleteSelected },
      { id: 'dev', label: mode === 'dev' ? 'Switch to Design Mode' : 'Switch to Dev Mode', shortcut: '⇧D', run: () => setMode(mode === 'dev' ? 'design' : 'dev') },
      { id: 'vars', label: 'Open Local Color Variables', run: () => setVariablesModalOpen(true) },
      { id: 'theme', label: 'Toggle Light / Dark Mode', run: toggleTheme },
      { id: 'rulers', label: 'Toggle Rulers', run: toggleRulers },
      { id: 'grid', label: 'Toggle Pixel Grid', run: togglePixelGrid },
      { id: 'ui', label: 'Toggle UI Visibility', shortcut: '⌘\\', run: toggleUI },
      { id: 'keys', label: 'Keyboard Shortcuts', shortcut: '?', run: () => setShortcutsModalOpen(true) },
    ];

    for (const p of FRAME_PRESETS) {
      base.push({
        id: `preset_${p.name}`,
        label: `Add Frame: ${p.name} (${p.width}×${p.height})`,
        run: () => {
          const cx = Math.round((window.innerWidth / 2 - viewport.x) / viewport.zoom - p.width / 2);
          const cy = Math.round((window.innerHeight / 2 - viewport.y) / viewport.zoom - p.height / 2);
          createNode('frame', cx, cy, p.width, p.height, null, { name: p.name });
        },
      });
    }
    return base;
  }, [
    mode,
    selectedIds,
    viewport,
    setTool,
    toggleTheme,
    toggleRulers,
    togglePixelGrid,
    toggleUI,
    fitToScreen,
    fitToSelection,
    groupSelected,
    ungroupSelected,
    frameSelection,
    createComponentFromSelected,
    setVariablesModalOpen,
    setShortcutsModalOpen,
    createNode,
    setMode,
    duplicateSelected,
    deleteSelected,
    toggleAutoLayout,
  ]);

  if (!commandPaletteOpen) return null;

  const filtered = actions.filter((a) =>
    a.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 bg-black/30 z-50 flex items-start justify-center pt-24"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        className="figma-popover w-[440px] max-h-[420px] flex flex-col overflow-hidden border border-[var(--border-panel)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setCommandPaletteOpen(false);
              if (e.key === 'Enter' && filtered[0]) {
                filtered[0].run();
                setCommandPaletteOpen(false);
                setQuery('');
              }
            }}
            placeholder="Search tools, frames, actions..."
            className="flex-1 bg-transparent outline-none text-[12px]"
          />
          <span className="text-[10px] text-[var(--text-tertiary)] px-1.5 py-0.5 rounded bg-[var(--bg-input)]">
            ESC
          </span>
        </div>
        <div className="flex-1 overflow-y-auto py-1.5">
          {filtered.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                item.run();
                setCommandPaletteOpen(false);
                setQuery('');
              }}
              className="w-full flex items-center justify-between px-3 py-2 text-[11.5px] hover:bg-[#0D99FF] hover:text-white transition-colors"
            >
              <span>{item.label}</span>
              {item.shortcut && <span className="text-[10px] opacity-65">{item.shortcut}</span>}
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="py-8 text-center text-[11px] text-[var(--text-tertiary)]">
              No matching commands found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
