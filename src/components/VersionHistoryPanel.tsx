import React, { useState } from 'react';
import { History, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useEditorStore } from '../store/useEditorStore';

export const VersionHistoryPanel: React.FC = () => {
  const {
    versionPanelOpen,
    setVersionPanelOpen,
    files,
    activeFileId,
    saveVersion,
    deleteVersion,
    showToast,
  } = useAppStore();

  const { loadDocument } = useEditorStore();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  if (!versionPanelOpen) return null;
  const activeFile = files.find((f) => f.id === activeFileId);
  const versions = activeFile?.versions || [];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveVersion(name || `Snapshot ${versions.length + 1}`, desc);
    setName('');
    setDesc('');
  };

  return (
    <aside className="figma-island fixed top-3 right-3 bottom-3 w-[272px] flex flex-col z-40 overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[var(--border-subtle)]">
        <span className="flex items-center gap-1.5 text-[12px] font-semibold">
          <History className="w-3.5 h-3.5" />
          Version history
        </span>
        <button
          onClick={() => setVersionPanelOpen(false)}
          className="p-1 rounded hover:bg-[var(--bg-surface-hover)]"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Save new version form */}
      <form onSubmit={handleSave} className="p-3 border-b border-[var(--border-subtle)] space-y-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Version name (e.g. v2 Hero)"
          className="figma-input w-full h-7 px-2"
        />
        <input
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Optional description..."
          className="figma-input w-full h-7 px-2"
        />
        <button
          type="submit"
          className="w-full h-7 rounded-[6px] bg-[#0D99FF] hover:bg-[#0B8CE9] text-white text-[11px] font-medium flex items-center justify-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Save to version history
        </button>
      </form>

      {/* Timeline list */}
      <div className="flex-1 overflow-y-auto p-3 relative">
        <div className="absolute left-[22px] top-4 bottom-4 w-px bg-[var(--border-panel)]" />

        {/* Current version dot */}
        <div className="relative flex items-start gap-3 pb-4">
          <div className="w-2.5 h-2.5 rounded-full bg-[#0D99FF] mt-1 shrink-0 ring-4 ring-[var(--bg-panel)] relative z-10" />
          <div>
            <div className="text-[11.5px] font-semibold">Current version</div>
            <div className="text-[10px] text-[var(--text-tertiary)]">Auto-saved just now</div>
          </div>
        </div>

        {versions.map((v) => (
          <div
            key={v.id}
            className="group relative flex items-start gap-3 pb-4"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-[#8C8C8C] mt-1 shrink-0 ring-4 ring-[var(--bg-panel)] relative z-10" />
            <div className="flex-1 min-w-0 rounded-[8px] p-2 -mt-1.5 hover:bg-[var(--bg-surface-hover)] transition-colors">
              <div className="text-[11.5px] font-semibold truncate">{v.name}</div>
              {v.description && (
                <div className="text-[10.5px] text-[var(--text-secondary)] mt-0.5">{v.description}</div>
              )}
              <div className="text-[10px] text-[var(--text-tertiary)] mt-1">
                {v.author} · {new Date(v.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div className="hidden group-hover:flex items-center gap-1.5 mt-2">
                <button
                  onClick={() => {
                    loadDocument({
                      name: activeFile?.name || 'Untitled',
                      pages: JSON.parse(JSON.stringify(v.pages)),
                      nodes: JSON.parse(JSON.stringify(v.nodes)),
                      activePageId: v.activePageId,
                      variables: activeFile?.variables || [],
                    });
                    showToast(`Restored “${v.name}”`);
                  }}
                  className="flex items-center gap-1 px-2 py-1 rounded bg-[#0D99FF] text-white text-[10px] font-medium"
                >
                  <RotateCcw className="w-3 h-3" />
                  Restore
                </button>
                <button
                  onClick={() => deleteVersion(v.id)}
                  className="p-1 rounded hover:bg-black/10 text-[var(--text-secondary)]"
                  title="Delete version"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {versions.length === 0 && (
          <div className="pl-6 pt-2 text-[11px] text-[var(--text-tertiary)]">
            No saved snapshots yet.
          </div>
        )}
      </div>
    </aside>
  );
};
