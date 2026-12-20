import React, { useState } from 'react';
import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignLeft,
  AlignRight,
  AlignStartHorizontal,
  AlignStartVertical,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FlipHorizontal2,
  FlipVertical2,
  Link2,
  Maximize,
  Minus,
  Moon,
  Play,
  Plus,
  Share2,
  Sun,
} from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';
import { BlendModeType, FRAME_PRESETS } from '../types/scene';
import { exportNode, generateComposeForNode, generateCssForNode, generateSwiftUiForNode } from '../utils/export';
import { uid } from '../utils/geometry';

interface RightPanelProps {
  onOpenPresent: () => void;
  onOpenShare: () => void;
}

export const RightPanel: React.FC<RightPanelProps> = ({ onOpenPresent, onOpenShare }) => {
  const {
    theme,
    toggleTheme,
    mode,
    rightTab,
    setRightTab,
    viewport,
    setViewport,
    fitToScreen,
    fitToSelection,
    pages,
    activePageId,
    updatePageBackground,
    nodes,
    variables,
    selectedIds,
    updateNode,
    pushHistory,
    alignSelected,
    bringForward,
    sendBackward,
    toggleAutoLayout,
    updateAutoLayout,
    createBooleanOp,
    toggleReadyForDev,
    applyVariableToFill,
    createNode,
  } = useEditorStore();

  const [copiedCss, setCopiedCss] = useState(false);
  const [devLang, setDevLang] = useState<'css' | 'swift' | 'compose'>('css');
  const [zoomMenuOpen, setZoomMenuOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'png' | 'jpg' | 'svg'>('png');
  const [exportScale, setExportScale] = useState<number>(2);

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];
  const selected = selectedIds.length === 1 ? nodes[selectedIds[0]] : null;
  const framesList = Object.values(nodes).filter((n) => n.type === 'frame' || n.type === 'section');

  const handleCopyCss = (css: string) => {
    navigator.clipboard.writeText(css).catch(() => {});
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 1600);
  };

  return (
    <aside className="figma-island fixed top-3 right-3 bottom-3 w-[264px] flex flex-col z-20 overflow-hidden">
      {/* Top collab bar */}
      <div className="flex items-center justify-between gap-2 px-3 pt-2.5 pb-2 border-b border-[var(--border-subtle)]">
        <div className="flex items-center -space-x-1.5">
          <div className="w-6 h-6 rounded-full bg-[#0D99FF] text-white text-[10px] font-semibold flex items-center justify-center ring-2 ring-[var(--bg-panel)]">
            Y
          </div>
          <div className="w-6 h-6 rounded-full bg-[#9747FF] text-white text-[10px] font-semibold flex items-center justify-center ring-2 ring-[var(--bg-panel)]">
            A
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            title="Toggle Light/Dark theme"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={onOpenPresent}
            className="p-1.5 rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            title="Present prototype"
          >
            <Play className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenShare}
            className="flex items-center gap-1 px-2.5 h-7 rounded-[6px] bg-[#0D99FF] hover:bg-[#0B8CE9] text-white text-[11px] font-medium transition-colors"
          >
            <Share2 className="w-3 h-3" />
            Share
          </button>
        </div>
      </div>

      {/* Tabs + Zoom dropdown */}
      <div className="relative flex items-center justify-between px-2.5 py-1.5 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-1">
          {mode === 'dev' ? (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#14AE5C]/15 text-[#14AE5C] font-semibold text-[11px]">
              <Code2 className="w-3.5 h-3.5" />
              Inspect
            </span>
          ) : (
            (['design', 'prototype'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setRightTab(t)}
                className={`px-2.5 py-1 rounded-[6px] text-[11px] font-medium capitalize transition-colors ${
                  rightTab === t
                    ? 'bg-[var(--bg-input)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t}
              </button>
            ))
          )}
        </div>
        <button
          onClick={() => setZoomMenuOpen((v) => !v)}
          className="flex items-center gap-0.5 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-1.5 py-0.5 rounded hover:bg-[var(--bg-surface-hover)]"
        >
          {Math.round(viewport.zoom * 100)}%
          <ChevronDown className="w-3 h-3" />
        </button>

        {zoomMenuOpen && (
          <div
            className="figma-popover absolute top-9 right-2 w-40 py-1 z-50 border border-[var(--border-panel)]"
            onMouseLeave={() => setZoomMenuOpen(false)}
          >
            {[0.5, 1, 2].map((z) => (
              <button
                key={z}
                onClick={() => {
                  setViewport({ zoom: z });
                  setZoomMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
              >
                Zoom to {z * 100}%
              </button>
            ))}
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            <button
              onClick={() => {
                fitToScreen();
                setZoomMenuOpen(false);
              }}
              className="w-full flex justify-between px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <span>Zoom to fit</span>
              <span className="opacity-60">⇧1</span>
            </button>
            <button
              onClick={() => {
                fitToSelection();
                setZoomMenuOpen(false);
              }}
              className="w-full flex justify-between px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <span>Zoom to selection</span>
              <span className="opacity-60">⇧2</span>
            </button>
          </div>
        )}
      </div>

      {/* Inspector Body */}
      <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
        {selectedIds.length >= 2 ? (
          <div className="p-3 space-y-3">
            <div className="text-[11px] font-semibold">
              {selectedIds.length} layers selected
            </div>
            <div className="flex items-center justify-between">
              {([['left', AlignStartVertical], ['center-x', AlignCenterVertical], ['right', AlignEndVertical], ['top', AlignStartHorizontal], ['center-y', AlignCenterHorizontal], ['bottom', AlignEndHorizontal]] as const).map(([align, Icon]) => (
                <button key={align} onClick={() => alignSelected(align)} className="p-1.5 rounded-[5px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]">
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
            <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
              <div className="text-[11px] font-semibold">Boolean Operations</div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['union', 'subtract', 'intersect', 'exclude'] as const).map((op) => (
                  <button
                    key={op}
                    onClick={() => createBooleanOp(op)}
                    className="h-7 rounded-[6px] bg-[var(--bg-input)] hover:bg-[#0D99FF] hover:text-white capitalize text-[11px] font-medium transition-colors"
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : !selected ? (
          <div className="p-3 space-y-4">
            <div className="space-y-2">
              <div className="text-[11px] font-semibold">Page</div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={activePage.backgroundColor}
                  onChange={(e) => updatePageBackground(e.target.value)}
                  className="w-6 h-6 rounded border border-[var(--border-panel)] cursor-pointer bg-transparent p-0"
                />
                <input
                  value={activePage.backgroundColor.toUpperCase()}
                  onChange={(e) => updatePageBackground(e.target.value)}
                  className="figma-input flex-1 px-2 uppercase"
                />
                <span className="text-[11px] text-[var(--text-secondary)]">100%</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <div className="text-[11px] font-semibold">Add Frame Preset</div>
              <div className="space-y-1">
                {FRAME_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => {
                      const cx = Math.round((window.innerWidth / 2 - viewport.x) / viewport.zoom - preset.width / 2);
                      const cy = Math.round((window.innerHeight / 2 - viewport.y) / viewport.zoom - preset.height / 2);
                      createNode('frame', cx, cy, preset.width, preset.height, null, {
                        name: preset.name,
                      });
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-[6px] hover:bg-[var(--bg-surface-hover)] text-[11px]"
                  >
                    <span>{preset.name}</span>
                    <span className="text-[10px] text-[var(--text-tertiary)]">
                      {preset.width} × {preset.height}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : mode === 'dev' ? (
          <div className="p-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold truncate">{selected.name}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#14AE5C]/15 text-[#14AE5C] font-medium shrink-0">
                {Math.round(selected.width)} × {Math.round(selected.height)}
              </span>
            </div>
            {(selected.type === 'frame' || selected.type === 'section') && (
              <button
                onClick={() => toggleReadyForDev(selected.id)}
                className={`w-full h-7 rounded-[6px] text-[11px] font-medium border transition-colors ${
                  selected.readyForDev
                    ? 'bg-[#14AE5C] text-white border-[#14AE5C]'
                    : 'border-[var(--border-panel)] hover:bg-[var(--bg-surface-hover)]'
                }`}
              >
                {selected.readyForDev ? '✓ Ready for dev' : 'Mark Ready for dev'}
              </button>
            )}
            <div className="space-y-1">
              <label className="text-[10.5px] font-semibold">Annotation</label>
              <textarea
                rows={2}
                value={selected.annotation || ''}
                onChange={(e) => updateNode(selected.id, { annotation: e.target.value })}
                onBlur={pushHistory}
                placeholder="Add dev handoff notes..."
                className="figma-input w-full h-auto p-1.5 resize-none text-[10.5px]"
              />
            </div>
            <div className="flex items-center gap-1 p-0.5 rounded-[6px] bg-[var(--bg-input)]">
              {([['css', 'CSS'], ['swift', 'SwiftUI'], ['compose', 'Compose']] as const).map(([k, lbl]) => (
                <button
                  key={k}
                  onClick={() => setDevLang(k)}
                  className={`flex-1 h-6 rounded-[5px] text-[10px] font-medium ${
                    devLang === k ? 'bg-[var(--bg-panel)] text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            {(() => {
              const code =
                devLang === 'swift'
                  ? generateSwiftUiForNode(selected)
                  : devLang === 'compose'
                  ? generateComposeForNode(selected)
                  : generateCssForNode(selected);
              return (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-semibold uppercase">{devLang}</span>
                    <button
                      onClick={() => handleCopyCss(code)}
                      className="flex items-center gap-1 text-[10px] text-[#0D99FF] hover:underline"
                    >
                      {copiedCss ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedCss ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <pre className="p-2.5 rounded-[8px] bg-[var(--bg-input)] text-[10px] leading-relaxed font-mono overflow-x-auto whitespace-pre-wrap text-[var(--text-primary)]">
                    {code}
                  </pre>
                </>
              );
            })()}
            <button
              onClick={() => exportNode(selected.id, nodes, exportFormat, exportScale)}
              className="w-full h-8 rounded-[6px] border border-[var(--border-panel)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-center gap-1.5 font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              Export {exportFormat.toUpperCase()} @{exportScale}x
            </button>
          </div>
        ) : rightTab === 'prototype' ? (
          <div className="p-3 space-y-3">
            <div className="text-[11px] font-semibold">Interaction</div>
            <div className="space-y-2">
              <label className="block text-[10px] text-[var(--text-secondary)]">Trigger</label>
              <select
                value={selected.prototype?.trigger || 'on-click'}
                onChange={(e) =>
                  updateNode(
                    selected.id,
                    {
                      prototype: {
                        targetId: selected.prototype?.targetId,
                        transition: selected.prototype?.transition || 'smart-animate',
                        trigger: e.target.value as 'on-click' | 'while-hovering' | 'after-delay',
                      },
                    },
                    true
                  )
                }
                className="figma-input w-full px-2"
              >
                <option value="on-click">On click</option>
                <option value="while-hovering">While hovering</option>
                <option value="after-delay">After delay</option>
              </select>

              <label className="block text-[10px] text-[var(--text-secondary)] pt-1">
                Navigate to
              </label>
              <select
                value={selected.prototype?.targetId || ''}
                onChange={(e) =>
                  updateNode(
                    selected.id,
                    {
                      prototype: {
                        trigger: selected.prototype?.trigger || 'on-click',
                        transition: selected.prototype?.transition || 'smart-animate',
                        targetId: e.target.value || undefined,
                      },
                    },
                    true
                  )
                }
                className="figma-input w-full px-2"
              >
                <option value="">None</option>
                {framesList
                  .filter((f) => f.id !== selected.id)
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
              </select>

              <label className="block text-[10px] text-[var(--text-secondary)] pt-1">
                Animation
              </label>
              <select
                value={selected.prototype?.transition || 'smart-animate'}
                onChange={(e) =>
                  updateNode(
                    selected.id,
                    {
                      prototype: {
                        trigger: selected.prototype?.trigger || 'on-click',
                        targetId: selected.prototype?.targetId,
                        transition: e.target.value as 'instant' | 'dissolve' | 'smart-animate',
                      },
                    },
                    true
                  )
                }
                className="figma-input w-full px-2"
              >
                <option value="instant">Instant</option>
                <option value="dissolve">Dissolve</option>
                <option value="smart-animate">Smart Animate</option>
              </select>
            </div>
          </div>
        ) : (
          <>
            {/* Alignment Row */}
            <div className="flex items-center justify-between px-3 py-2">
              {(
                [
                  ['left', AlignStartVertical],
                  ['center-x', AlignCenterVertical],
                  ['right', AlignEndVertical],
                  ['top', AlignStartHorizontal],
                  ['center-y', AlignCenterHorizontal],
                  ['bottom', AlignEndHorizontal],
                ] as const
              ).map(([align, Icon]) => (
                <button
                  key={align}
                  onClick={() => alignSelected(align)}
                  className="p-1.5 rounded-[5px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                  title={`Align ${align}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>

            {/* Position & Layout */}
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold">Position & Layout</span>
                <div className="flex items-center gap-0.5 text-[10px]">
                  <button
                    onClick={() => updateNode(selected.id, { flipX: !selected.flipX }, true)}
                    className={`p-1 rounded ${selected.flipX ? 'bg-[var(--bg-input)] text-[#0D99FF]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'}`}
                    title="Flip horizontal"
                  >
                    <FlipHorizontal2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => updateNode(selected.id, { flipY: !selected.flipY }, true)}
                    className={`p-1 rounded ${selected.flipY ? 'bg-[var(--bg-input)] text-[#0D99FF]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'}`}
                    title="Flip vertical"
                  >
                    <FlipVertical2 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => updateNode(selected.id, { lockAspect: !selected.lockAspect }, true)}
                    className={`p-1 rounded ${selected.lockAspect ? 'bg-[var(--bg-input)] text-[#0D99FF]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'}`}
                    title="Lock aspect ratio"
                  >
                    <Link2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <NumField label="X" value={Math.round(selected.x)} onChange={(v) => updateNode(selected.id, { x: v })} onBlur={pushHistory} />
                <NumField label="Y" value={Math.round(selected.y)} onChange={(v) => updateNode(selected.id, { y: v })} onBlur={pushHistory} />
                <NumField label="W" value={Math.round(selected.width)} onChange={(v) => updateNode(selected.id, { width: Math.max(4, v) })} onBlur={pushHistory} />
                <NumField label="H" value={Math.round(selected.height)} onChange={(v) => updateNode(selected.id, { height: Math.max(4, v) })} onBlur={pushHistory} />
                <NumField label="∠" value={Math.round(selected.rotation)} onChange={(v) => updateNode(selected.id, { rotation: v })} onBlur={pushHistory} />
                <div className="flex items-center gap-1">
                  <NumField
                    label="R"
                    value={Math.round(selected.cornerRadius)}
                    onChange={(v) => updateNode(selected.id, { cornerRadius: Math.max(0, v) })}
                    onBlur={pushHistory}
                  />
                  <button
                    onClick={() =>
                      updateNode(
                        selected.id,
                        {
                          independentCorners: !selected.independentCorners,
                          cornerRadii: selected.cornerRadii || {
                            tl: selected.cornerRadius,
                            tr: selected.cornerRadius,
                            br: selected.cornerRadius,
                            bl: selected.cornerRadius,
                          },
                        },
                        true
                      )
                    }
                    className={`p-1.5 rounded ${selected.independentCorners ? 'bg-[var(--bg-input)] text-[#0D99FF]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'}`}
                    title="Independent corners"
                  >
                    <Maximize className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {selected.independentCorners && selected.cornerRadii && (
                <div className="grid grid-cols-4 gap-1 pt-1">
                  {(['tl', 'tr', 'br', 'bl'] as const).map((k) => (
                    <input
                      key={k}
                      type="number"
                      min={0}
                      title={k.toUpperCase()}
                      value={selected.cornerRadii![k]}
                      onChange={(e) =>
                        updateNode(selected.id, {
                          cornerRadii: { ...selected.cornerRadii!, [k]: Math.max(0, Number(e.target.value)) },
                        })
                      }
                      onBlur={pushHistory}
                      className="figma-input px-1 text-center text-[10px]"
                    />
                  ))}
                </div>
              )}

              {(selected.type === 'frame' || selected.type === 'section') && (
                <label className="flex items-center gap-2 pt-1 text-[11px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(selected.clipContent)}
                    onChange={(e) => updateNode(selected.id, { clipContent: e.target.checked }, true)}
                    className="accent-[#0D99FF]"
                  />
                  Clip content
                </label>
              )}

              <div className="flex items-center justify-end gap-2 text-[10px] pt-0.5">
                <button onClick={sendBackward} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  Send backward
                </button>
                <button onClick={bringForward} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  Bring forward
                </button>
              </div>
            </div>

            {/* Auto Layout (Frames & Components) */}
            {(selected.type === 'frame' || selected.type === 'component') && (
              <div className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold">Auto Layout</span>
                  <button
                    onClick={() => toggleAutoLayout(selected.id)}
                    className="p-0.5 rounded hover:bg-[var(--bg-surface-hover)]"
                    title="Toggle Auto Layout (Shift+A)"
                  >
                    {selected.autoLayout?.enabled ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {selected.autoLayout?.enabled && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-4 gap-1">
                      {(['horizontal', 'vertical', 'wrap', 'grid'] as const).map((dir) => (
                        <button
                          key={dir}
                          onClick={() =>
                            updateAutoLayout(selected.id, {
                              direction: dir,
                              columns: dir === 'grid' ? selected.autoLayout?.columns || 2 : selected.autoLayout?.columns,
                            })
                          }
                          className={`h-6 rounded text-[10px] capitalize ${
                            selected.autoLayout?.direction === dir
                              ? 'bg-[#0D99FF] text-white'
                              : 'bg-[var(--bg-input)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {dir === 'horizontal' ? 'Row' : dir === 'vertical' ? 'Col' : dir === 'wrap' ? 'Wrap' : 'Grid'}
                        </button>
                      ))}
                    </div>
                    {selected.autoLayout.direction === 'grid' && (
                      <NumField
                        label="Col"
                        value={selected.autoLayout.columns || 2}
                        onChange={(v) => updateAutoLayout(selected.id, { columns: Math.max(1, Math.min(12, v)) })}
                        onBlur={pushHistory}
                      />
                    )}
                    <div className="grid grid-cols-2 gap-1.5">
                      <NumField
                        label="G"
                        value={selected.autoLayout.gap}
                        onChange={(v) => updateAutoLayout(selected.id, { gap: Math.max(0, v) })}
                        onBlur={pushHistory}
                      />
                      <NumField
                        label="P"
                        value={selected.autoLayout.paddingLeft}
                        onChange={(v) =>
                          updateAutoLayout(selected.id, {
                            paddingTop: Math.max(0, v),
                            paddingRight: Math.max(0, v),
                            paddingBottom: Math.max(0, v),
                            paddingLeft: Math.max(0, v),
                          })
                        }
                        onBlur={pushHistory}
                      />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-[var(--text-secondary)]">Alignment</span>
                      <div className="grid grid-cols-3 gap-0.5 p-1 rounded bg-[var(--bg-input)]">
                        {(['start', 'center', 'end'] as const).map((row) =>
                          (['start', 'center', 'end'] as const).map((col) => {
                            const active =
                              selected.autoLayout?.align === row &&
                              selected.autoLayout?.justify === col;
                            return (
                              <button
                                key={`${row}-${col}`}
                                onClick={() =>
                                  updateAutoLayout(selected.id, { align: row, justify: col })
                                }
                                className={`w-3.5 h-3.5 rounded-[2px] flex items-center justify-center`}
                              >
                                <span
                                  className={`rounded-full ${
                                    active ? 'w-2 h-2 bg-[#0D99FF]' : 'w-1 h-1 bg-[var(--text-tertiary)]'
                                  }`}
                                />
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Appearance */}
            <div className="p-3 space-y-2">
              <div className="text-[11px] font-semibold">Appearance</div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[var(--text-secondary)] w-12">Opacity</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(selected.opacity * 100)}
                  onChange={(e) => updateNode(selected.id, { opacity: Number(e.target.value) / 100 })}
                  onMouseUp={pushHistory}
                  className="flex-1 accent-[#0D99FF]"
                />
                <span className="text-[11px] w-8 text-right">{Math.round(selected.opacity * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[var(--text-secondary)] w-12">Blend</span>
                <select
                  value={selected.blendMode || 'source-over'}
                  onChange={(e) => updateNode(selected.id, { blendMode: e.target.value as BlendModeType }, true)}
                  className="figma-input flex-1 px-1.5"
                >
                  <option value="source-over">Pass through</option>
                  <option value="multiply">Multiply</option>
                  <option value="screen">Screen</option>
                  <option value="overlay">Overlay</option>
                  <option value="darken">Darken</option>
                  <option value="lighten">Lighten</option>
                </select>
              </div>
            </div>

            {/* Typography */}
            {selected.type === 'text' && selected.text && (
              <div className="p-3 space-y-2">
                <div className="text-[11px] font-semibold">Typography</div>
                <textarea
                  rows={2}
                  value={selected.text.content}
                  onChange={(e) =>
                    updateNode(selected.id, { text: { ...selected.text!, content: e.target.value } })
                  }
                  onBlur={pushHistory}
                  className="figma-input w-full h-auto p-1.5 resize-none"
                />
                <select
                  value={selected.text.fontFamily}
                  onChange={(e) =>
                    updateNode(selected.id, { text: { ...selected.text!, fontFamily: e.target.value } }, true)
                  }
                  className="figma-input w-full px-1.5"
                >
                  <option value="Inter">Inter</option>
                  <option value="system-ui">System UI</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Arial">Arial</option>
                  <option value="monospace">Monospace</option>
                </select>
                <div className="grid grid-cols-2 gap-1.5">
                  <NumField
                    label="Sz"
                    value={selected.text.fontSize}
                    onChange={(v) =>
                      updateNode(selected.id, {
                        text: {
                          ...selected.text!,
                          fontSize: Math.max(8, v),
                          lineHeight: Math.round(Math.max(8, v) * 1.25),
                        },
                      })
                    }
                    onBlur={pushHistory}
                  />
                  <select
                    value={selected.text.fontWeight}
                    onChange={(e) =>
                      updateNode(
                        selected.id,
                        { text: { ...selected.text!, fontWeight: Number(e.target.value) as 400 | 500 | 600 | 700 } },
                        true
                      )
                    }
                    className="figma-input px-1.5"
                  >
                    <option value={400}>Regular</option>
                    <option value={500}>Medium</option>
                    <option value={600}>SemiBold</option>
                    <option value={700}>Bold</option>
                  </select>
                  <NumField
                    label="LH"
                    value={selected.text.lineHeight}
                    onChange={(v) =>
                      updateNode(selected.id, { text: { ...selected.text!, lineHeight: Math.max(8, v) } })
                    }
                    onBlur={pushHistory}
                  />
                  <NumField
                    label="LS"
                    value={selected.text.letterSpacing}
                    onChange={(v) =>
                      updateNode(selected.id, { text: { ...selected.text!, letterSpacing: v } })
                    }
                    onBlur={pushHistory}
                  />
                </div>
                <div className="flex items-center gap-1">
                  {([['original', '—'], ['upper', 'AA'], ['lower', 'aa'], ['title', 'Ab']] as const).map(([c, lbl]) => (
                    <button
                      key={c}
                      onClick={() =>
                        updateNode(selected.id, { text: { ...selected.text!, textCase: c } }, true)
                      }
                      className={`flex-1 h-6 text-[10px] rounded-[5px] ${
                        (selected.text?.textCase || 'original') === c
                          ? 'bg-[var(--bg-input)] font-semibold text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                  <button
                    onClick={() =>
                      updateNode(selected.id, { text: { ...selected.text!, underline: !selected.text?.underline } }, true)
                    }
                    className={`w-7 h-6 text-[10px] underline rounded-[5px] ${
                      selected.text.underline ? 'bg-[#0D99FF] text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    U
                  </button>
                  <button
                    onClick={() =>
                      updateNode(selected.id, { text: { ...selected.text!, strikethrough: !selected.text?.strikethrough } }, true)
                    }
                    className={`w-7 h-6 text-[10px] line-through rounded-[5px] ${
                      selected.text.strikethrough ? 'bg-[#0D99FF] text-white' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    S
                  </button>
                </div>
                <div className="flex items-center gap-1">
                  {([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]] as const).map(([al, Icon]) => (
                    <button
                      key={al}
                      onClick={() => updateNode(selected.id, { text: { ...selected.text!, textAlign: al } }, true)}
                      className={`flex-1 h-6 flex items-center justify-center rounded-[5px] ${
                        selected.text?.textAlign === al
                          ? 'bg-[var(--bg-input)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Fill */}
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold">Fill</span>
                <button
                  onClick={() =>
                    updateNode(
                      selected.id,
                      {
                        fills: [
                          ...selected.fills,
                          { id: uid('f'), type: 'solid', color: '#D9D9D9', opacity: 1, visible: true },
                        ],
                      },
                      true
                    )
                  }
                  className="p-0.5 rounded hover:bg-[var(--bg-surface-hover)]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              {selected.fills.map((f, idx) => (
                <div key={f.id} className="space-y-1.5">
                  <div className="flex items-center gap-1">
                    <input
                      type="color"
                      value={f.color}
                      onChange={(e) => {
                        const next = [...selected.fills];
                        next[idx] = { ...f, color: e.target.value, variableId: undefined };
                        updateNode(selected.id, { fills: next });
                      }}
                      onBlur={pushHistory}
                      className="w-6 h-6 rounded border border-[var(--border-panel)] cursor-pointer p-0 bg-transparent shrink-0"
                    />
                    <input
                      value={f.color.toUpperCase()}
                      onChange={(e) => {
                        const next = [...selected.fills];
                        next[idx] = { ...f, color: e.target.value, variableId: undefined };
                        updateNode(selected.id, { fills: next });
                      }}
                      onBlur={pushHistory}
                      className="figma-input flex-1 min-w-0 px-1.5 uppercase"
                    />
                    <button
                      onClick={() => {
                        const next = [...selected.fills];
                        next[idx] = { ...f, visible: !f.visible };
                        updateNode(selected.id, { fills: next }, true);
                      }}
                      className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      {f.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    </button>
                    <button
                      onClick={() =>
                        updateNode(selected.id, { fills: selected.fills.filter((item) => item.id !== f.id) }, true)
                      }
                      className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1">
                    <select
                      value={f.type}
                      onChange={(e) => {
                        const next = [...selected.fills];
                        next[idx] = {
                          ...f,
                          type: e.target.value as 'solid' | 'linear' | 'radial' | 'angular',
                          secondaryColor: f.secondaryColor || '#9747FF',
                          angle: f.angle ?? 135,
                        };
                        updateNode(selected.id, { fills: next }, true);
                      }}
                      className="figma-input h-5 text-[10px] px-1"
                    >
                      <option value="solid">Solid</option>
                      <option value="linear">Linear</option>
                      <option value="radial">Radial</option>
                      <option value="angular">Angular</option>
                    </select>
                    {f.type !== 'solid' && (
                      <input
                        type="color"
                        value={f.secondaryColor || '#9747FF'}
                        onChange={(e) => {
                          const next = [...selected.fills];
                          next[idx] = { ...f, secondaryColor: e.target.value };
                          updateNode(selected.id, { fills: next });
                        }}
                        className="w-5 h-5 rounded border border-[var(--border-panel)] cursor-pointer p-0 bg-transparent"
                      />
                    )}
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={Math.round(f.opacity * 100)}
                      onChange={(e) => {
                        const next = [...selected.fills];
                        next[idx] = { ...f, opacity: Math.max(0, Math.min(100, Number(e.target.value))) / 100 };
                        updateNode(selected.id, { fills: next });
                      }}
                      onBlur={pushHistory}
                      className="figma-input h-5 w-11 px-1 text-center text-[10px]"
                    />
                    <span className="text-[9.5px] text-[var(--text-tertiary)]">%</span>
                    {variables.length > 0 && (
                      <select
                        value={f.variableId || ''}
                        onChange={(e) => {
                          if (e.target.value) applyVariableToFill(selected.id, idx, e.target.value);
                        }}
                        className="figma-input h-5 flex-1 min-w-0 text-[9.5px] px-1"
                        title="Bind color variable"
                      >
                        <option value="">Token…</option>
                        {variables.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Stroke */}
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold">Stroke</span>
                <button
                  onClick={() =>
                    updateNode(
                      selected.id,
                      {
                        strokes: [
                          ...selected.strokes,
                          {
                            id: uid('s'),
                            color: '#1E1E1E',
                            width: 1,
                            opacity: 1,
                            visible: true,
                            position: 'inside',
                            dashed: false,
                          },
                        ],
                      },
                      true
                    )
                  }
                  className="p-0.5 rounded hover:bg-[var(--bg-surface-hover)]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              {selected.strokes.map((st, idx) => (
                <div key={st.id} className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={st.color}
                      onChange={(e) => {
                        const next = [...selected.strokes];
                        next[idx] = { ...st, color: e.target.value };
                        updateNode(selected.id, { strokes: next });
                      }}
                      className="w-6 h-6 rounded border border-[var(--border-panel)] cursor-pointer p-0 bg-transparent shrink-0"
                    />
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={st.width}
                      onChange={(e) => {
                        const next = [...selected.strokes];
                        next[idx] = { ...st, width: Math.max(0, Number(e.target.value)) };
                        updateNode(selected.id, { strokes: next });
                      }}
                      onBlur={pushHistory}
                      className="figma-input w-11 px-1 text-center"
                    />
                    <button
                      onClick={() => {
                        const next = [...selected.strokes];
                        next[idx] = { ...st, dashed: !st.dashed };
                        updateNode(selected.id, { strokes: next }, true);
                      }}
                      className={`px-1.5 h-6 rounded text-[10px] ${
                        st.dashed ? 'bg-[#0D99FF] text-white' : 'bg-[var(--bg-input)] text-[var(--text-secondary)]'
                      }`}
                    >
                      Dash
                    </button>
                    <button
                      onClick={() =>
                        updateNode(selected.id, { strokes: selected.strokes.filter((item) => item.id !== st.id) }, true)
                      }
                      className="p-1 ml-auto text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Effects */}
            <div className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold">Effects</span>
                <button
                  onClick={() =>
                    updateNode(
                      selected.id,
                      {
                        effects: [
                          ...selected.effects,
                          {
                            id: uid('e'),
                            type: 'drop-shadow',
                            x: 0,
                            y: 8,
                            blur: 20,
                            spread: 0,
                            color: '#000000',
                            opacity: 0.16,
                            visible: true,
                          },
                        ],
                      },
                      true
                    )
                  }
                  className="p-0.5 rounded hover:bg-[var(--bg-surface-hover)]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              {selected.effects.map((ef, idx) => (
                <div key={ef.id} className="p-1.5 rounded-[6px] bg-[var(--bg-input)] space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <select
                      value={ef.type}
                      onChange={(e) => {
                        const next = [...selected.effects];
                        next[idx] = { ...ef, type: e.target.value as 'drop-shadow' | 'inner-shadow' | 'layer-blur' };
                        updateNode(selected.id, { effects: next }, true);
                      }}
                      className="bg-transparent text-[10.5px] font-medium outline-none"
                    >
                      <option value="drop-shadow">Drop shadow</option>
                      <option value="inner-shadow">Inner shadow</option>
                      <option value="layer-blur">Layer blur</option>
                    </select>
                    <button
                      onClick={() =>
                        updateNode(selected.id, { effects: selected.effects.filter((item) => item.id !== ef.id) }, true)
                      }
                      className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <input
                      type="number"
                      title="X"
                      value={ef.x}
                      onChange={(e) => {
                        const next = [...selected.effects];
                        next[idx] = { ...ef, x: Number(e.target.value) };
                        updateNode(selected.id, { effects: next });
                      }}
                      className="figma-input h-5 px-1 text-center text-[10px]"
                    />
                    <input
                      type="number"
                      title="Y"
                      value={ef.y}
                      onChange={(e) => {
                        const next = [...selected.effects];
                        next[idx] = { ...ef, y: Number(e.target.value) };
                        updateNode(selected.id, { effects: next });
                      }}
                      className="figma-input h-5 px-1 text-center text-[10px]"
                    />
                    <input
                      type="number"
                      title="Blur"
                      min={0}
                      value={ef.blur}
                      onChange={(e) => {
                        const next = [...selected.effects];
                        next[idx] = { ...ef, blur: Math.max(0, Number(e.target.value)) };
                        updateNode(selected.id, { effects: next });
                      }}
                      className="figma-input h-5 px-1 text-center text-[10px]"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Layout Grid (Frames only) */}
            {selected.type === 'frame' && (
              <div className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold">Layout Grid</span>
                  <button
                    onClick={() =>
                      updateNode(
                        selected.id,
                        {
                          layoutGrids: [
                            ...(selected.layoutGrids || []),
                            {
                              id: uid('lg'),
                              pattern: 'columns',
                              size: 20,
                              count: 12,
                              gutter: 16,
                              margin: 24,
                              color: '#F24822',
                              opacity: 0.1,
                              visible: true,
                            },
                          ],
                        },
                        true
                      )
                    }
                    className="p-0.5 rounded hover:bg-[var(--bg-surface-hover)]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                {selected.layoutGrids?.map((lg, idx) => (
                  <div key={lg.id} className="flex items-center gap-1.5 text-[10.5px]">
                    <select
                      value={lg.pattern}
                      onChange={(e) => {
                        const next = [...(selected.layoutGrids || [])];
                        next[idx] = { ...lg, pattern: e.target.value as 'grid' | 'columns' | 'rows' };
                        updateNode(selected.id, { layoutGrids: next }, true);
                      }}
                      className="figma-input h-6 px-1.5 flex-1"
                    >
                      <option value="columns">Columns ({lg.count})</option>
                      <option value="rows">Rows ({lg.count})</option>
                      <option value="grid">Grid ({lg.size}px)</option>
                    </select>
                    <button
                      onClick={() => {
                        const next = [...(selected.layoutGrids || [])];
                        next[idx] = { ...lg, visible: !lg.visible };
                        updateNode(selected.id, { layoutGrids: next }, true);
                      }}
                      className="p-1 text-[var(--text-secondary)]"
                    >
                      {lg.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    </button>
                    <button
                      onClick={() =>
                        updateNode(
                          selected.id,
                          { layoutGrids: (selected.layoutGrids || []).filter((item) => item.id !== lg.id) },
                          true
                        )
                      }
                      className="p-1 text-[var(--text-secondary)]"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Export */}
            <div className="p-3 space-y-2">
              <div className="text-[11px] font-semibold">Export</div>
              <div className="flex items-center gap-1.5">
                <select
                  value={exportScale}
                  onChange={(e) => setExportScale(Number(e.target.value))}
                  className="figma-input w-16 px-1.5"
                >
                  <option value={1}>1x</option>
                  <option value={2}>2x</option>
                  <option value={3}>3x</option>
                  <option value={4}>4x</option>
                </select>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as 'png' | 'jpg' | 'svg')}
                  className="figma-input flex-1 px-1.5 uppercase"
                >
                  <option value="png">PNG</option>
                  <option value="jpg">JPG</option>
                  <option value="svg">SVG</option>
                </select>
              </div>
              <button
                onClick={() => exportNode(selected.id, nodes, exportFormat, exportScale)}
                className="w-full h-7 rounded-[6px] border border-[var(--border-panel)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-center gap-1.5 text-[11px] font-medium transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export {selected.name.slice(0, 12)}
              </button>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};

function NumField({
  label,
  value,
  onChange,
  onBlur,
}: {
  label: string;
  value: number;
  onChange: (val: number) => void;
  onBlur: () => void;
}) {
  return (
    <label className="figma-input flex items-center gap-1.5 px-2 cursor-text">
      <span className="text-[10px] text-[var(--text-tertiary)] w-3 shrink-0">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onBlur={onBlur}
        className="w-full bg-transparent outline-none text-[11px] text-[var(--text-primary)]"
      />
    </label>
  );
}
