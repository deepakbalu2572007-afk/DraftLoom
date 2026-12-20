import React, { useMemo, useRef, useState } from 'react';
import {
  Clock,
  Copy,
  FileCode2,
  FolderOpen,
  Globe,
  Grid2x2,
  List,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Star,
  Sun,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { DashboardSection, DesignFile, useAppStore } from '../store/useAppStore';
import { getSelectionBounds } from '../utils/geometry';
import { TEMPLATES } from '../utils/templates';

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const FileThumbnail: React.FC<{ file: DesignFile }> = ({ file }) => {
  const page = file.pages[0];
  const bounds = useMemo(
    () => (page ? getSelectionBounds(page.rootIds, file.nodes) : null),
    [page, file.nodes]
  );

  if (!page || !bounds || page.rootIds.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[var(--bg-input)] text-[11px] text-[var(--text-tertiary)]">
        Blank canvas
      </div>
    );
  }

  const pad = 40;
  const vb = `${bounds.x - pad} ${bounds.y - pad} ${bounds.width + pad * 2} ${bounds.height + pad * 2}`;

  const renderNode = (id: string): React.ReactNode => {
    const n = file.nodes[id];
    if (!n || !n.visible || n.type === 'comment') return null;
    const f = n.fills.find((fi) => fi.visible);
    const fill = f ? f.color : 'none';
    const x = n.parentId ? (file.nodes[n.parentId]?.x || 0) + n.x : n.x;
    const y = n.parentId ? (file.nodes[n.parentId]?.y || 0) + n.y : n.y;

    return (
      <g key={id} opacity={n.opacity}>
        {n.type === 'ellipse' ? (
          <ellipse cx={x + n.width / 2} cy={y + n.height / 2} rx={n.width / 2} ry={n.height / 2} fill={fill} />
        ) : n.type === 'text' ? (
          <rect x={x} y={y + 6} width={Math.min(n.width, 180)} height={Math.max(8, (n.text?.fontSize || 14) * 0.6)} rx={3} fill={fill} opacity={0.65} />
        ) : (
          <rect x={x} y={y} width={n.width} height={n.height} rx={n.cornerRadius || 0} fill={fill} />
        )}
        {n.childrenIds?.map(renderNode)}
      </g>
    );
  };

  return (
    <div className="w-full h-full bg-[#F0F0F0] dark:bg-[#232323] overflow-hidden flex items-center justify-center">
      <svg viewBox={vb} className="w-full h-full p-2">
        {page.rootIds.map(renderNode)}
      </svg>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const {
    currentUser,
    theme,
    toggleTheme,
    dashboardSection,
    setDashboardSection,
    files,
    openFile,
    createFileFromTemplate,
    toggleStarFile,
    duplicateFile,
    trashFile,
    restoreFile,
    deleteFilePermanently,
    importFileJson,
    setAccountModalOpen,
    showToast,
  } = useAppStore();

  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'updated' | 'name'>('updated');
  const importRef = useRef<HTMLInputElement>(null);

  const navItems: Array<{ id: DashboardSection; label: string; icon: React.ReactNode }> = [
    { id: 'recents', label: 'Recents', icon: <Clock className="w-4 h-4" /> },
    { id: 'drafts', label: 'Drafts', icon: <FolderOpen className="w-4 h-4" /> },
    { id: 'starred', label: 'Starred', icon: <Star className="w-4 h-4" /> },
    { id: 'teams', label: 'Teams', icon: <Users className="w-4 h-4" /> },
    { id: 'community', label: 'Templates', icon: <Globe className="w-4 h-4" /> },
    { id: 'trash', label: 'Trash', icon: <Trash2 className="w-4 h-4" /> },
  ];

  const visibleFiles = useMemo(() => {
    let list = files.filter((f) => {
      if (dashboardSection === 'trash') return f.trashed;
      if (f.trashed) return false;
      if (dashboardSection === 'drafts') return f.folder === 'drafts';
      if (dashboardSection === 'starred') return f.starred;
      if (dashboardSection === 'teams') return f.folder === 'team';
      return true;
    });
    if (query.trim()) {
      list = list.filter((f) => f.name.toLowerCase().includes(query.toLowerCase()));
    }
    if (sortBy === 'name') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list = [...list].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    }
    return list;
  }, [files, dashboardSection, query, sortBy]);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importFileJson(String(reader.result));
      if (!ok) showToast('Invalid JSON design file');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="w-screen h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-hidden">
      <input ref={importRef} type="file" accept=".json" className="hidden" onChange={handleImport} />

      {/* Left Sidebar */}
      <aside className="w-[244px] shrink-0 bg-[var(--bg-panel)] border-r border-[var(--border-panel)] flex flex-col">
        {/* Account switcher */}
        <button
          onClick={() => setAccountModalOpen(true)}
          className="flex items-center gap-2.5 px-3.5 py-3 hover:bg-[var(--bg-surface-hover)] border-b border-[var(--border-subtle)] text-left transition-colors"
        >
          <div
            className="w-7 h-7 rounded-full text-white text-[12px] font-bold flex items-center justify-center shrink-0"
            style={{ background: currentUser?.avatarColor || '#0D99FF' }}
          >
            {currentUser?.name.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-semibold truncate">{currentUser?.name}</div>
            <div className="text-[10px] text-[var(--text-tertiary)] truncate">{currentUser?.plan} · {currentUser?.email}</div>
          </div>
          <Settings className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
        </button>

        {/* Search */}
        <div className="px-3 pt-3 pb-2">
          <label className="figma-input flex items-center gap-2 px-2.5 h-8">
            <Search className="w-3.5 h-3.5 text-[var(--text-tertiary)] shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search files..."
              className="w-full bg-transparent outline-none text-[11.5px]"
            />
          </label>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-1 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setDashboardSection(item.id)}
              className={`w-full flex items-center gap-2.5 px-2.5 h-8 rounded-[7px] text-[12px] font-medium transition-colors ${
                dashboardSection === item.id
                  ? 'bg-[#0D99FF]/12 text-[#0D99FF]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.id === 'trash' && files.some((f) => f.trashed) && (
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--bg-input)]">
                  {files.filter((f) => f.trashed).length}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Bottom theme button */}
        <div className="p-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <span className="text-[10.5px] text-[var(--text-tertiary)]">DraftLoom Studio</span>
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]"
            title="Toggle Light / Dark theme"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Action Bar */}
        <header className="h-14 px-6 border-b border-[var(--border-panel)] bg-[var(--bg-panel)] flex items-center justify-between gap-4 shrink-0">
          <h1 className="text-[15px] font-semibold capitalize">{dashboardSection}</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => importRef.current?.click()}
              className="flex items-center gap-1.5 px-3 h-8 rounded-[7px] border border-[var(--border-panel)] hover:bg-[var(--bg-surface-hover)] text-[12px] font-medium"
            >
              <Upload className="w-3.5 h-3.5" />
              Import
            </button>
            <button
              onClick={() => createFileFromTemplate('tpl_blank', 'Untitled')}
              className="flex items-center gap-1.5 px-3.5 h-8 rounded-[7px] bg-[#0D99FF] hover:bg-[#0B8CE9] text-white text-[12px] font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              New design file
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Quick Template Strip (visible on Recents & Templates) */}
          {(dashboardSection === 'recents' || dashboardSection === 'community') && (
            <section>
              <h2 className="text-[12px] font-semibold text-[var(--text-secondary)] mb-3">
                {dashboardSection === 'community' ? 'Community Starter Templates' : 'Start from a template'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => createFileFromTemplate(tpl.id)}
                    className="group text-left rounded-[12px] bg-[var(--bg-panel)] border border-[var(--border-panel)] hover:border-[#0D99FF] overflow-hidden transition-all shadow-sm"
                  >
                    <div
                      className="h-24 w-full flex items-center justify-center text-white text-[12px] font-semibold"
                      style={{ background: tpl.accent }}
                    >
                      {tpl.category}
                    </div>
                    <div className="p-3">
                      <div className="text-[12px] font-semibold group-hover:text-[#0D99FF] transition-colors">
                        {tpl.name}
                      </div>
                      <div className="text-[10.5px] text-[var(--text-tertiary)] mt-0.5 line-clamp-2">
                        {tpl.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Files List / Grid */}
          {dashboardSection !== 'community' && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-semibold text-[var(--text-secondary)]">
                  {visibleFiles.length} {visibleFiles.length === 1 ? 'file' : 'files'}
                </span>
                <div className="flex items-center gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'updated' | 'name')}
                    className="figma-input px-2 h-7 text-[11px]"
                  >
                    <option value="updated">Last modified</option>
                    <option value="name">Alphabetical</option>
                  </select>
                  <div className="flex items-center p-0.5 rounded-[6px] bg-[var(--bg-input)]">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-1 rounded ${viewMode === 'grid' ? 'bg-[var(--bg-panel)] shadow-sm' : 'text-[var(--text-tertiary)]'}`}
                    >
                      <Grid2x2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-1 rounded ${viewMode === 'list' ? 'bg-[var(--bg-panel)] shadow-sm' : 'text-[var(--text-tertiary)]'}`}
                    >
                      <List className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {visibleFiles.length === 0 ? (
                <div className="rounded-[12px] border border-dashed border-[var(--border-panel)] py-16 text-center text-[12px] text-[var(--text-tertiary)]">
                  No files here yet. Create a new design file or choose a template above.
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {visibleFiles.map((file) => (
                    <div
                      key={file.id}
                      onClick={() => !file.trashed && openFile(file.id)}
                      className={`group rounded-[12px] bg-[var(--bg-panel)] border border-[var(--border-panel)] overflow-hidden transition-all shadow-sm ${
                        file.trashed ? 'opacity-80' : 'cursor-pointer hover:border-[#0D99FF]'
                      }`}
                    >
                      <div className="h-40 w-full border-b border-[var(--border-subtle)] relative">
                        <FileThumbnail file={file} />
                        {!file.trashed && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleStarFile(file.id);
                            }}
                            className={`absolute top-2 right-2 p-1.5 rounded-md bg-white/85 dark:bg-black/60 backdrop-blur-sm transition-opacity ${
                              file.starred ? 'opacity-100 text-[#F59E0B]' : 'opacity-0 group-hover:opacity-100 text-[var(--text-secondary)]'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${file.starred ? 'fill-current' : ''}`} />
                          </button>
                        )}
                      </div>
                      <div className="p-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <FileCode2 className="w-4 h-4 text-[#0D99FF] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[12px] font-semibold truncate">{file.name}</div>
                            <div className="text-[10px] text-[var(--text-tertiary)]">
                              Edited {formatRelative(file.updatedAt)} · {file.teamName || 'Drafts'}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                          {file.trashed ? (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  restoreFile(file.id);
                                }}
                                className="p-1 rounded hover:bg-[var(--bg-surface-hover)] text-[#14AE5C]"
                                title="Restore"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteFilePermanently(file.id);
                                }}
                                className="p-1 rounded hover:bg-[var(--bg-surface-hover)] text-[#F24822]"
                                title="Delete permanently"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  duplicateFile(file.id);
                                }}
                                className="p-1 rounded hover:bg-[var(--bg-surface-hover)]"
                                title="Duplicate"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  trashFile(file.id);
                                }}
                                className="p-1 rounded hover:bg-[var(--bg-surface-hover)] hover:text-[#F24822]"
                                title="Move to Trash"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-[10px] bg-[var(--bg-panel)] border border-[var(--border-panel)] divide-y divide-[var(--border-subtle)] overflow-hidden">
                  {visibleFiles.map((file) => (
                    <div
                      key={file.id}
                      onClick={() => !file.trashed && openFile(file.id)}
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FileCode2 className="w-4 h-4 text-[#0D99FF] shrink-0" />
                        <span className="text-[12px] font-medium truncate">{file.name}</span>
                      </div>
                      <div className="flex items-center gap-4 text-[11px] text-[var(--text-tertiary)] shrink-0">
                        <span>{file.teamName || 'Drafts'}</span>
                        <span>{formatRelative(file.updatedAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
};
