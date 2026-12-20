import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, HelpCircle, PanelLeftOpen, X } from 'lucide-react';
import { AccountModal } from './components/AccountModal';
import { AuthScreen } from './components/AuthScreen';
import { BottomToolbar } from './components/BottomToolbar';
import { Canvas } from './components/Canvas';
import { CommandPalette } from './components/CommandPalette';
import { ContextMenu } from './components/ContextMenu';
import { Dashboard } from './components/Dashboard';
import { LeftPanel } from './components/LeftPanel';
import { PresentModal } from './components/PresentModal';
import { RightPanel } from './components/RightPanel';
import { ShortcutsModal } from './components/ShortcutsModal';
import { Toast } from './components/Toast';
import { VariablesModal } from './components/VariablesModal';
import { VersionHistoryPanel } from './components/VersionHistoryPanel';
import { useAppStore } from './store/useAppStore';
import { useEditorStore } from './store/useEditorStore';

export const App: React.FC = () => {
  const {
    route,
    theme: appTheme,
    activeFileId,
    files,
    syncActiveFileData,
    versionPanelOpen,
    showToast,
  } = useAppStore();

  const {
    theme: editorTheme,
    showUI,
    showLeftPanel,
    toggleLeftPanel,
    toggleUI,
    setTool,
    setMode,
    mode,
    undo,
    redo,
    deleteSelected,
    duplicateSelected,
    copySelected,
    pasteClipboard,
    groupSelected,
    ungroupSelected,
    frameSelection,
    createComponentFromSelected,
    toggleAutoLayout,
    selectedIds,
    bringForward,
    sendBackward,
    fitToScreen,
    fitToSelection,
    setCommandPaletteOpen,
    setShortcutsModalOpen,
    fileName,
    pages,
    nodes,
    activePageId,
    variables,
    loadDocument,
  } = useEditorStore();

  const [presenting, setPresenting] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const lastLoadedFileId = useRef<string | null>(null);

  // Sync theme globally onto <html> and between stores
  useEffect(() => {
    document.documentElement.classList.toggle('dark', appTheme === 'dark');
    if (editorTheme !== appTheme) {
      useEditorStore.setState({ theme: appTheme });
    }
  }, [appTheme, editorTheme]);

  // Load file into editor whenever activeFileId changes on editor route
  useEffect(() => {
    if (route !== 'editor' || !activeFileId) return;
    if (lastLoadedFileId.current === activeFileId) return;
    const target = files.find((f) => f.id === activeFileId);
    if (target) {
      lastLoadedFileId.current = activeFileId;
      loadDocument({
        name: target.name,
        pages: target.pages,
        nodes: target.nodes,
        activePageId: target.activePageId,
        variables: target.variables,
      });
    }
  }, [route, activeFileId, files, loadDocument]);

  // Debounced auto-sync editor changes back to multi-file dashboard store
  useEffect(() => {
    if (route !== 'editor' || !activeFileId) return;
    const timer = setTimeout(() => {
      syncActiveFileData({ name: fileName, pages, nodes, activePageId, variables });
    }, 350);
    return () => clearTimeout(timer);
  }, [route, activeFileId, fileName, pages, nodes, activePageId, variables, syncActiveFileData]);

  // Global editor keyboard shortcuts
  useEffect(() => {
    if (route !== 'editor') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
        return;
      }
      if (mod && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && key === 'd') {
        e.preventDefault();
        duplicateSelected();
        return;
      }
      if (mod && key === 'c') {
        copySelected();
        return;
      }
      if (mod && key === 'v') {
        pasteClipboard();
        return;
      }
      if (mod && e.altKey && key === 'g') {
        e.preventDefault();
        frameSelection();
        return;
      }
      if (mod && e.altKey && key === 'k') {
        e.preventDefault();
        createComponentFromSelected();
        showToast('Component created');
        return;
      }
      if (mod && e.shiftKey && key === 'g') {
        e.preventDefault();
        ungroupSelected();
        return;
      }
      if (mod && key === 'g') {
        e.preventDefault();
        groupSelected();
        return;
      }
      if (mod && key === '\\') {
        e.preventDefault();
        toggleUI();
        return;
      }
      if (key === 'delete' || key === 'backspace') {
        deleteSelected();
        return;
      }
      if (key === ']') {
        bringForward();
        return;
      }
      if (key === '[') {
        sendBackward();
        return;
      }
      if (e.key === '?') {
        setShortcutsModalOpen(true);
        return;
      }
      if (e.shiftKey && key === '1') {
        fitToScreen();
        return;
      }
      if (e.shiftKey && key === '2') {
        fitToSelection();
        return;
      }
      if (e.shiftKey && key === 'a') {
        if (selectedIds[0]) toggleAutoLayout(selectedIds[0]);
        return;
      }
      if (e.shiftKey && key === 's') {
        setTool('section');
        return;
      }
      if (e.shiftKey && key === 'l') {
        setTool('arrow');
        return;
      }
      if (e.shiftKey && key === 'p') {
        setTool('pencil');
        return;
      }
      if (e.shiftKey && key === 'd') {
        setMode(mode === 'dev' ? 'design' : 'dev');
        return;
      }
      if (key === 'v') setTool('move');
      if (key === 'k') setTool('scale');
      if (key === 'h') setTool('hand');
      if (key === 'f') setTool('frame');
      if (key === 'r') setTool('rectangle');
      if (key === 'o') setTool('ellipse');
      if (key === 'l') setTool('line');
      if (key === 'p') setTool('pen');
      if (key === 't') setTool('text');
      if (key === 'c') setTool('comment');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    route,
    undo,
    redo,
    deleteSelected,
    duplicateSelected,
    copySelected,
    pasteClipboard,
    groupSelected,
    ungroupSelected,
    frameSelection,
    createComponentFromSelected,
    toggleAutoLayout,
    selectedIds,
    bringForward,
    sendBackward,
    fitToScreen,
    fitToSelection,
    setCommandPaletteOpen,
    setShortcutsModalOpen,
    setTool,
    setMode,
    mode,
    toggleUI,
    showToast,
  ]);

  if (route === 'auth') {
    return (
      <>
        <AuthScreen />
        <Toast />
      </>
    );
  }

  if (route === 'dashboard') {
    return (
      <>
        <Dashboard />
        <AccountModal />
        <Toast />
      </>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Canvas />

      {showUI && (
        <>
          {showLeftPanel ? (
            <LeftPanel />
          ) : (
            <button
              onClick={toggleLeftPanel}
              className="figma-island fixed top-3 left-3 w-9 h-9 flex items-center justify-center z-20 hover:bg-[var(--bg-surface-hover)]"
              title="Open sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
          {versionPanelOpen ? (
            <VersionHistoryPanel />
          ) : (
            <RightPanel
              onOpenPresent={() => setPresenting(true)}
              onOpenShare={() => setShareOpen(true)}
            />
          )}
          <BottomToolbar />
          <button
            onClick={() => setShortcutsModalOpen(true)}
            className="figma-island fixed bottom-4 right-[282px] w-8 h-8 rounded-full flex items-center justify-center z-20 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            title="Keyboard shortcuts (?)"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </>
      )}

      <ContextMenu />
      <CommandPalette />
      <VariablesModal />
      <ShortcutsModal />
      <AccountModal />
      <Toast />

      {presenting && <PresentModal onClose={() => setPresenting(false)} />}

      {shareOpen && (
        <div
          className="fixed inset-0 bg-black/35 z-50 flex items-center justify-center"
          onClick={() => setShareOpen(false)}
        >
          <div
            className="figma-popover w-[400px] p-4 border border-[var(--border-panel)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <span className="text-[13px] font-semibold">Share “{fileName}”</span>
              <button
                onClick={() => setShareOpen(false)}
                className="p-1 rounded hover:bg-[var(--bg-surface-hover)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-4 space-y-3">
              <div className="flex gap-2">
                <input
                  placeholder="Add email, separated by commas"
                  className="figma-input flex-1 h-8 px-2.5"
                />
                <button
                  onClick={() => {
                    showToast('Invite sent');
                    setShareOpen(false);
                  }}
                  className="px-3 h-8 rounded-[6px] bg-[#0D99FF] hover:bg-[#0B8CE9] text-white font-medium text-[11px]"
                >
                  Invite
                </button>
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                Anyone with the link can view this local prototype.
              </div>
            </div>
            <div className="flex justify-end pt-2 border-t border-[var(--border-subtle)]">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href).catch(() => {});
                  setLinkCopied(true);
                  showToast('Link copied to clipboard');
                  setTimeout(() => setLinkCopied(false), 1800);
                }}
                className="flex items-center gap-1.5 px-3 h-8 rounded-[6px] border border-[var(--border-panel)] hover:bg-[var(--bg-surface-hover)] font-medium text-[11px]"
              >
                {linkCopied ? <Check className="w-3.5 h-3.5 text-[#14AE5C]" /> : <Copy className="w-3.5 h-3.5" />}
                {linkCopied ? 'Link copied' : 'Copy link'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
