import React, { useState } from 'react';
import {
  ArrowRight,
  Box,
  ChevronDown,
  ChevronRight,
  Circle,
  Component,
  Copy,
  Download,
  Eye,
  EyeOff,
  Frame,
  Hash,
  History,
  Home,
  Image as ImageIcon,
  Lock,
  MessageSquare,
  Minus,
  Moon,
  Palette,
  PanelLeftClose,
  PenTool,
  Plus,
  RotateCcw,
  Search,
  Square,
  Star,
  Sun,
  Trash2,
  Triangle,
  Type,
  Unlock,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useEditorStore } from '../store/useEditorStore';
import { NodeType, SceneNode } from '../types/scene';

const FigmaMark: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 40 40" fill="none" aria-label="App logo">
    <defs>
      <linearGradient id="brandGradNav" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0D99FF" />
        <stop offset="100%" stopColor="#9747FF" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="34" height="34" rx="10" fill="url(#brandGradNav)" />
    <rect x="11" y="11" width="9" height="9" rx="2.5" fill="#FFFFFF" />
    <rect x="22" y="11" width="7" height="18" rx="2.5" fill="#FFFFFF" fillOpacity="0.82" />
    <circle cx="15.5" cy="25.5" r="3.8" fill="#14AE5C" stroke="#FFFFFF" strokeWidth="1.5" />
  </svg>
);

function NodeIcon({ type, isSelected }: { type: NodeType; isSelected: boolean }) {
  const cls = 'w-3.5 h-3.5 shrink-0';
  const color = isSelected
    ? 'text-white'
    : type === 'component'
    ? 'text-[#9747FF]'
    : 'text-[var(--text-secondary)]';
  switch (type) {
    case 'frame':
      return <Hash className={`${cls} ${color}`} />;
    case 'section':
      return <Frame className={`${cls} ${color}`} />;
    case 'group':
      return <Box className={`${cls} ${color}`} />;
    case 'ellipse':
      return <Circle className={`${cls} ${color}`} />;
    case 'polygon':
      return <Triangle className={`${cls} ${color}`} />;
    case 'star':
      return <Star className={`${cls} ${color}`} />;
    case 'line':
      return <Minus className={`${cls} ${color}`} />;
    case 'arrow':
      return <ArrowRight className={`${cls} ${color}`} />;
    case 'vector':
      return <PenTool className={`${cls} ${color}`} />;
    case 'image':
      return <ImageIcon className={`${cls} ${color}`} />;
    case 'text':
      return <Type className={`${cls} ${color}`} />;
    case 'component':
      return <Component className={`${cls} ${color}`} />;
    case 'comment':
      return <MessageSquare className={`${cls} ${color}`} />;
    default:
      return <Square className={`${cls} ${color}`} />;
  }
}

export const LeftPanel: React.FC = () => {
  const {
    fileName,
    setFileName,
    theme,
    toggleTheme,
    leftTab,
    setLeftTab,
    pages,
    activePageId,
    setActivePage,
    addPage,
    renamePage,
    duplicatePage,
    deletePage,
    nodes,
    variables,
    selectedIds,
    select,
    addToSelection,
    toggleVisibility,
    toggleLock,
    renameNode,
    reorderLayer,
    toggleLeftPanel,
    toggleRulers,
    togglePixelGrid,
    showRulers,
    showPixelGrid,
    createNode,
    resetDocument,
    setVariablesModalOpen,
    setCommandPaletteOpen,
    fitToScreen,
  } = useEditorStore();

  const { setRoute, setVersionPanelOpen, showToast } = useAppStore();

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        name: fileName,
        pages,
        nodes,
        activePageId,
        variables,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = `${fileName.replace(/\s+/g, '-').toLowerCase()}.draftloom.json`;
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Exported .draftloom.json file');
  };

  const [menuOpen, setMenuOpen] = useState(false);
  const [pagesExpanded, setPagesExpanded] = useState(true);
  const [layerQuery, setLayerQuery] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    frame_mobile: true,
    frame_card: true,
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [dragId, setDragId] = useState<string | null>(null);

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];
  const componentsList = Object.values(nodes).filter((n) => n.type === 'component');

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderLayerRow = (id: string, depth = 0): React.ReactNode => {
    const node: SceneNode | undefined = nodes[id];
    if (!node) return null;
    const matchesSearch =
      !layerQuery.trim() ||
      node.name.toLowerCase().includes(layerQuery.toLowerCase()) ||
      node.type.toLowerCase().includes(layerQuery.toLowerCase());
    const childMatches = (node.childrenIds || []).some((cid) =>
      nodes[cid]?.name.toLowerCase().includes(layerQuery.toLowerCase())
    );
    if (!matchesSearch && !childMatches) return null;

    const isSelected = selectedIds.includes(id);
    const hasChildren = (node.childrenIds?.length || 0) > 0;
    const isExpanded = expandedNodes[id] ?? true;

    return (
      <div key={id}>
        <div
          draggable
          onDragStart={() => setDragId(id)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (dragId && dragId !== id) reorderLayer(dragId, id);
            setDragId(null);
          }}
          onClick={(e) => {
            if (e.shiftKey || e.ctrlKey || e.metaKey) addToSelection(id);
            else select([id]);
          }}
          onDoubleClick={() => {
            setEditingId(id);
            setEditValue(node.name);
          }}
          style={{ paddingLeft: 10 + depth * 14 }}
          className={`group flex items-center gap-1.5 h-7 pr-2 mx-1.5 rounded-[6px] cursor-pointer transition-colors ${
            isSelected
              ? node.type === 'component'
                ? 'bg-[#9747FF] text-white'
                : 'bg-[#0D99FF] text-white'
              : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
          } ${!node.visible ? 'opacity-45' : ''}`}
        >
          <div className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
            {hasChildren && (
              <button onClick={(e) => toggleExpand(id, e)} className="opacity-70 hover:opacity-100">
                {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              </button>
            )}
          </div>
          <NodeIcon type={node.type} isSelected={isSelected} />
          {editingId === id ? (
            <input
              autoFocus
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={() => {
                renameNode(id, editValue);
                setEditingId(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  renameNode(id, editValue);
                  setEditingId(null);
                }
                if (e.key === 'Escape') setEditingId(null);
              }}
              className="flex-1 min-w-0 px-1 py-0.5 text-[11px] rounded bg-white text-[#1E1E1E] outline-none"
            />
          ) : (
            <span className="flex-1 min-w-0 truncate font-medium text-[11px]">{node.name}</span>
          )}
          <div className="hidden group-hover:flex items-center gap-1 shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleLock(id);
              }}
              className="p-0.5 rounded hover:bg-black/10"
              title={node.locked ? 'Unlock' : 'Lock'}
            >
              {node.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3 opacity-60" />}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleVisibility(id);
              }}
              className="p-0.5 rounded hover:bg-black/10"
              title={node.visible ? 'Hide' : 'Show'}
            >
              {node.visible ? <Eye className="w-3 h-3 opacity-70" /> : <EyeOff className="w-3 h-3" />}
            </button>
          </div>
        </div>
        {hasChildren && isExpanded && (
          <div>
            {[...(node.childrenIds || [])].reverse().map((cid) => renderLayerRow(cid, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="figma-island fixed top-3 left-3 bottom-3 w-[248px] flex flex-col z-20 overflow-hidden">
      {/* Header */}
      <div className="relative flex items-center justify-between px-3 pt-2.5 pb-2 border-b border-[var(--border-subtle)]">
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="flex items-center gap-2 px-1.5 py-1 -ml-1 rounded-md hover:bg-[var(--bg-surface-hover)] transition-colors"
          title="Main menu"
        >
          <FigmaMark />
          <ChevronDown className="w-3 h-3 text-[var(--text-secondary)]" />
        </button>

        <div className="flex items-center gap-0.5">
          <button
            onClick={() => setVariablesModalOpen(true)}
            className="p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            title="Local Variables"
          >
            <Palette className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={toggleLeftPanel}
            className="p-1.5 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>
        </div>

        {menuOpen && (
          <div
            className="figma-popover absolute top-11 left-2 w-56 py-1.5 z-50 border border-[var(--border-panel)]"
            onMouseLeave={() => setMenuOpen(false)}
          >
            <button
              onClick={() => {
                setRoute('dashboard');
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] font-medium hover:bg-[#0D99FF] hover:text-white"
            >
              <Home className="w-3.5 h-3.5" />
              Back to files
            </button>
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            <button
              onClick={() => {
                setCommandPaletteOpen(true);
                setMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <span>Quick Actions...</span>
              <span className="opacity-65">Ctrl+K</span>
            </button>
            <button
              onClick={() => {
                setVersionPanelOpen(true);
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <History className="w-3.5 h-3.5" />
              Show version history
            </button>
            <button
              onClick={() => {
                handleExportJson();
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <Download className="w-3.5 h-3.5" />
              Export file (.json)
            </button>
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            <button
              onClick={() => {
                fitToScreen();
                setMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <span>Zoom to Fit</span>
              <span className="opacity-65">Shift+1</span>
            </button>
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            <button
              onClick={() => {
                toggleTheme();
                setMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <span className="flex items-center gap-2">
                {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </span>
            </button>
            <button
              onClick={() => {
                setVariablesModalOpen(true);
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <Palette className="w-3.5 h-3.5" />
              Local Color Variables
            </button>
            <button
              onClick={() => {
                toggleRulers();
                setMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <span>Rulers</span>
              <span className="opacity-65">{showRulers ? 'On' : 'Off'}</span>
            </button>
            <button
              onClick={() => {
                togglePixelGrid();
                setMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <span>Pixel Grid</span>
              <span className="opacity-65">{showPixelGrid ? 'On' : 'Off'}</span>
            </button>
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            <button
              onClick={() => {
                resetDocument();
                setMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Sample File
            </button>
          </div>
        )}
      </div>

      {/* File title */}
      <div className="px-3 py-2 border-b border-[var(--border-subtle)]">
        <input
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          className="w-full bg-transparent text-[12px] font-semibold text-[var(--text-primary)] outline-none hover:bg-[var(--bg-surface-hover)] focus:bg-[var(--bg-input)] px-1.5 py-0.5 -mx-1.5 rounded"
        />
        <div className="text-[10px] text-[var(--text-tertiary)] mt-0.5">Drafts · Auto-saved</div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 px-2.5 pt-2 pb-1.5">
        {(['layers', 'assets'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setLeftTab(t)}
            className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium capitalize transition-colors ${
              leftTab === t
                ? 'bg-[var(--bg-input)] text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {leftTab === 'layers' ? (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Pages */}
          <div className="border-b border-[var(--border-subtle)] pb-1.5">
            <div className="flex items-center justify-between px-3 py-1.5">
              <button
                onClick={() => setPagesExpanded((v) => !v)}
                className="flex items-center gap-1 text-[11px] font-semibold text-[var(--text-primary)]"
              >
                {pagesExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                Pages
              </button>
              <button
                onClick={addPage}
                className="p-0.5 rounded hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)]"
                title="Add new page"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            {pagesExpanded && (
              <div className="space-y-0.5 px-1.5 max-h-28 overflow-y-auto">
                {pages.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setActivePage(p.id)}
                    onDoubleClick={() => {
                      setEditingPageId(p.id);
                      setEditValue(p.name);
                    }}
                    className={`group flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] text-[11px] cursor-pointer transition-colors ${
                      p.id === activePageId
                        ? 'bg-[var(--bg-input)] font-medium text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    {editingPageId === p.id ? (
                      <input
                        autoFocus
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onBlur={() => {
                          renamePage(p.id, editValue);
                          setEditingPageId(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            renamePage(p.id, editValue);
                            setEditingPageId(null);
                          }
                        }}
                        className="flex-1 min-w-0 bg-white text-[#1E1E1E] px-1 rounded outline-none"
                      />
                    ) : (
                      <span className="flex-1 truncate">{p.name}</span>
                    )}
                    <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicatePage(p.id);
                        }}
                        className="p-0.5 rounded hover:bg-black/10"
                        title="Duplicate page"
                      >
                        <Copy className="w-2.5 h-2.5" />
                      </button>
                      {pages.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deletePage(p.id);
                          }}
                          className="p-0.5 rounded hover:bg-black/10 text-red-500"
                          title="Delete page"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Layers header + Search */}
          <div className="px-3 pt-2 pb-1.5 space-y-1.5">
            <div className="text-[11px] font-semibold text-[var(--text-primary)]">Layers</div>
            <label className="figma-input flex items-center gap-1.5 px-2">
              <Search className="w-3 h-3 text-[var(--text-tertiary)] shrink-0" />
              <input
                value={layerQuery}
                onChange={(e) => setLayerQuery(e.target.value)}
                placeholder="Filter layers..."
                className="w-full bg-transparent outline-none text-[11px]"
              />
            </label>
          </div>
          <div className="flex-1 overflow-y-auto pb-3">
            {[...activePage.rootIds].reverse().map((id) => renderLayerRow(id, 0))}
            {activePage.rootIds.length === 0 && (
              <div className="px-4 py-6 text-center text-[11px] text-[var(--text-tertiary)]">
                Empty page. Pick a tool from the bottom toolbar to draw.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          <div>
            <div className="text-[11px] font-semibold text-[var(--text-primary)] mb-2">
              Components ({componentsList.length})
            </div>
            <div className="space-y-1.5">
              {componentsList.map((comp) => (
                <button
                  key={comp.id}
                  onClick={() => {
                    createNode('component', comp.x + 60, comp.y + 60, comp.width, comp.height, null, {
                      name: `${comp.name} Instance`,
                      cornerRadius: comp.cornerRadius,
                      fills: JSON.parse(JSON.stringify(comp.fills)),
                    });
                  }}
                  className="w-full flex items-center gap-2.5 p-2 rounded-[8px] border border-[var(--border-subtle)] hover:border-[#9747FF] transition-colors text-left"
                >
                  <div
                    className="w-9 h-7 rounded flex items-center justify-center shrink-0"
                    style={{ background: comp.fills[0]?.color || '#9747FF' }}
                  >
                    <Component className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-medium truncate text-[var(--text-primary)]">
                      {comp.name}
                    </div>
                    <div className="text-[10px] text-[var(--text-tertiary)]">
                      Click to insert instance
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                Color Variables ({variables.length})
              </span>
              <button
                onClick={() => setVariablesModalOpen(true)}
                className="text-[10px] text-[#0D99FF] hover:underline"
              >
                Manage
              </button>
            </div>
            <div className="space-y-1">
              {variables.map((v) => (
                <div key={v.id} className="flex items-center gap-2 px-2 py-1 rounded bg-[var(--bg-input)]">
                  <div
                    className="w-4 h-4 rounded-sm border border-black/10 shrink-0"
                    style={{ background: theme === 'dark' ? v.dark : v.light }}
                  />
                  <span className="text-[10.5px] flex-1 truncate">{v.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
