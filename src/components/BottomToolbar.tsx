import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronUp,
  Circle,
  Code2,
  Frame,
  Hand,
  Hash,
  Image as ImageIcon,
  Maximize2,
  MessageSquare,
  Minus,
  MousePointer2,
  PenTool,
  Pencil,
  Search,
  Square,
  Star,
  Triangle,
  Type,
} from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';
import { ToolType } from '../types/scene';

export const BottomToolbar: React.FC = () => {
  const { activeTool, setTool, mode, setMode, setCommandPaletteOpen, createNode, viewport } =
    useEditorStore();
  const [shapeMenuOpen, setShapeMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const shapeTools: Array<{ id: ToolType; label: string; key: string; icon: React.ReactNode }> = [
    { id: 'rectangle', label: 'Rectangle', key: 'R', icon: <Square className="w-3.5 h-3.5" /> },
    { id: 'line', label: 'Line', key: 'L', icon: <Minus className="w-3.5 h-3.5" /> },
    { id: 'arrow', label: 'Arrow', key: '⇧L', icon: <ArrowRight className="w-3.5 h-3.5" /> },
    { id: 'ellipse', label: 'Ellipse', key: 'O', icon: <Circle className="w-3.5 h-3.5" /> },
    { id: 'polygon', label: 'Polygon', key: '', icon: <Triangle className="w-3.5 h-3.5" /> },
    { id: 'star', label: 'Star', key: '', icon: <Star className="w-3.5 h-3.5" /> },
  ];

  const isShapeActive = ['rectangle', 'line', 'arrow', 'ellipse', 'polygon', 'star'].includes(
    activeTool
  );

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onload = () => {
        const maxW = 360;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const cx = Math.round((window.innerWidth / 2 - viewport.x) / viewport.zoom - w / 2);
        const cy = Math.round((window.innerHeight / 2 - viewport.y) / viewport.zoom - h / 2);
        createNode('image', cx, cy, w, h, null, { name: file.name.replace(/\.[^.]+$/, ''), imageSrc: src });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const btnCls = (active: boolean) =>
    `relative flex items-center justify-center w-8 h-8 rounded-[8px] transition-colors ${
      active
        ? 'bg-[#0D99FF] text-white'
        : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
    }`;

  return (
    <div className="figma-island fixed bottom-4 left-1/2 -translate-x-1/2 h-11 px-1.5 flex items-center gap-0.5 z-30">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImagePick}
      />

      {/* Move, Scale, Hand */}
      <button onClick={() => setTool('move')} className={btnCls(activeTool === 'move')} title="Move (V)">
        <MousePointer2 className="w-4 h-4" />
      </button>
      <button onClick={() => setTool('scale')} className={btnCls(activeTool === 'scale')} title="Scale (K)">
        <Maximize2 className="w-3.5 h-3.5" />
      </button>
      <button onClick={() => setTool('hand')} className={btnCls(activeTool === 'hand')} title="Hand tool (H / Space)">
        <Hand className="w-4 h-4" />
      </button>

      <div className="w-px h-5 bg-[var(--border-subtle)] mx-1" />

      {/* Frame & Section */}
      <button onClick={() => setTool('frame')} className={btnCls(activeTool === 'frame')} title="Frame (F)">
        <Hash className="w-4 h-4" />
      </button>
      <button onClick={() => setTool('section')} className={btnCls(activeTool === 'section')} title="Section (Shift+S)">
        <Frame className="w-4 h-4" />
      </button>

      {/* Shapes dropdown */}
      <div className="relative flex items-center">
        <button
          onClick={() => setTool(isShapeActive ? activeTool : 'rectangle')}
          className={btnCls(isShapeActive)}
          title="Shapes (R, O, L, Shift+L)"
        >
          {activeTool === 'ellipse' ? (
            <Circle className="w-4 h-4" />
          ) : activeTool === 'polygon' ? (
            <Triangle className="w-4 h-4" />
          ) : activeTool === 'star' ? (
            <Star className="w-4 h-4" />
          ) : activeTool === 'arrow' ? (
            <ArrowRight className="w-4 h-4" />
          ) : activeTool === 'line' ? (
            <Minus className="w-4 h-4" />
          ) : (
            <Square className="w-4 h-4" />
          )}
        </button>
        <button
          onClick={() => setShapeMenuOpen((o) => !o)}
          className="w-4 h-8 flex items-center justify-center rounded hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)]"
          title="More shapes & image"
        >
          <ChevronUp className="w-3 h-3" />
        </button>
        {shapeMenuOpen && (
          <div
            className="figma-popover absolute bottom-12 left-0 w-44 py-1 border border-[var(--border-panel)]"
            onMouseLeave={() => setShapeMenuOpen(false)}
          >
            {shapeTools.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setTool(s.id);
                  setShapeMenuOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
              >
                <span className="flex items-center gap-2">
                  {s.icon}
                  {s.label}
                </span>
                <span className="opacity-60">{s.key}</span>
              </button>
            ))}
            <div className="my-1 border-t border-[var(--border-subtle)]" />
            <button
              onClick={() => {
                setShapeMenuOpen(false);
                fileInputRef.current?.click();
              }}
              className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] hover:bg-[#0D99FF] hover:text-white"
            >
              <span className="flex items-center gap-2">
                <ImageIcon className="w-3.5 h-3.5" />
                Place Image...
              </span>
              <span className="opacity-60">⇧⌘K</span>
            </button>
          </div>
        )}
      </div>

      {/* Pen & Pencil */}
      <button onClick={() => setTool('pen')} className={btnCls(activeTool === 'pen')} title="Pen vector tool (P)">
        <PenTool className="w-3.5 h-3.5" />
      </button>
      <button onClick={() => setTool('pencil')} className={btnCls(activeTool === 'pencil')} title="Pencil freehand (Shift+P)">
        <Pencil className="w-3.5 h-3.5" />
      </button>

      {/* Text & Comment */}
      <button onClick={() => setTool('text')} className={btnCls(activeTool === 'text')} title="Text (T)">
        <Type className="w-4 h-4" />
      </button>
      <button onClick={() => setTool('comment')} className={btnCls(activeTool === 'comment')} title="Comment (C)">
        <MessageSquare className="w-4 h-4" />
      </button>

      <div className="w-px h-5 bg-[var(--border-subtle)] mx-1" />

      {/* Quick Actions Ctrl+K */}
      <button
        onClick={() => setCommandPaletteOpen(true)}
        className={btnCls(false)}
        title="Quick Actions (Ctrl+K)"
      >
        <Search className="w-3.5 h-3.5" />
      </button>

      {/* Design / Dev Mode toggle */}
      <button
        onClick={() => setMode(mode === 'dev' ? 'design' : 'dev')}
        style={mode === 'dev' ? { backgroundColor: '#14AE5C', color: '#FFFFFF' } : undefined}
        className={`flex items-center gap-1.5 h-8 px-2.5 rounded-[8px] text-[11px] font-semibold transition-colors ${
          mode === 'dev'
            ? 'text-white shadow-sm'
            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
        }`}
        title="Toggle Dev Mode (Shift+D)"
      >
        <Code2 className="w-3.5 h-3.5" />
        Dev
      </button>
    </div>
  );
};
