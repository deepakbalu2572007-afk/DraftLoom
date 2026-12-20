import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Smartphone, Sparkles, X } from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';
import { hexToRgba } from '../utils/geometry';

interface PresentModalProps {
  onClose: () => void;
}

export const PresentModal: React.FC<PresentModalProps> = ({ onClose }) => {
  const { pages, activePageId, nodes } = useEditorStore();
  const activePage = pages.find((p) => p.id === activePageId) || pages[0];
  const frames = activePage.rootIds
    .map((id) => nodes[id])
    .filter((n) => n && (n.type === 'frame' || n.type === 'section'));

  const [index, setIndex] = useState(0);
  const [showHints, setShowHints] = useState(false);
  const [showDevice, setShowDevice] = useState(true);
  const current = frames[index];
  const isMobile = current ? current.width <= 430 && current.height >= 700 : false;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && frames.length > 1) {
        setIndex((i) => (i + 1) % frames.length);
      }
      if (e.key === 'ArrowLeft' && frames.length > 1) {
        setIndex((i) => (i - 1 + frames.length) % frames.length);
      }
      if (e.key.toLowerCase() === 'r') setIndex(0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [frames.length, onClose]);

  const renderDomNode = (id: string): React.ReactNode => {
    const node = nodes[id];
    if (!node || !node.visible) return null;
    const f = node.fills.find((fi) => fi.visible);
    const s = node.strokes.find((st) => st.visible);
    const sh = node.effects.find((ef) => ef.visible && ef.type === 'drop-shadow');
    const isInteractive = Boolean(node.prototype?.targetId);

    const bg = !f
      ? 'transparent'
      : f.type === 'linear'
      ? `linear-gradient(${f.angle ?? 135}deg, ${hexToRgba(f.color, f.opacity)}, ${hexToRgba(f.secondaryColor || '#9747FF', f.opacity)})`
      : f.type === 'radial'
      ? `radial-gradient(circle, ${hexToRgba(f.color, f.opacity)}, ${hexToRgba(f.secondaryColor || '#9747FF', f.opacity)})`
      : hexToRgba(f.color, f.opacity);

    const style: React.CSSProperties = {
      position: 'absolute',
      left: node.x,
      top: node.y,
      width: node.width,
      height: node.height,
      opacity: node.opacity,
      transform: node.rotation ? `rotate(${node.rotation}deg)` : undefined,
      borderRadius: node.type === 'ellipse' ? '9999px' : node.cornerRadius,
      cursor: isInteractive ? 'pointer' : 'default',
      boxShadow: sh ? `${sh.x}px ${sh.y}px ${sh.blur}px ${sh.spread}px ${hexToRgba(sh.color, sh.opacity)}` : undefined,
      outline: showHints && isInteractive ? '2px solid #0D99FF' : undefined,
      outlineOffset: showHints && isInteractive ? '2px' : undefined,
    };

    const handleClick = () => {
      if (node.prototype?.targetId) {
        const nextIdx = frames.findIndex((fr) => fr.id === node.prototype?.targetId);
        if (nextIdx !== -1) setIndex(nextIdx);
      }
    };

    if (node.type === 'text' && node.text) {
      return (
        <div
          key={id}
          onClick={handleClick}
          style={{
            ...style,
            color: f ? hexToRgba(f.color, f.opacity) : '#1E1E1E',
            fontSize: node.text.fontSize,
            fontWeight: node.text.fontWeight,
            fontFamily: node.text.fontFamily,
            lineHeight: `${node.text.lineHeight}px`,
            letterSpacing: `${node.text.letterSpacing}px`,
            textAlign: node.text.textAlign,
            textDecoration: [
              node.text.underline ? 'underline' : '',
              node.text.strikethrough ? 'line-through' : '',
            ]
              .filter(Boolean)
              .join(' ') || undefined,
          }}
        >
          {node.text.content}
        </div>
      );
    }

    return (
      <div
        key={id}
        onClick={handleClick}
        style={{
          ...style,
          background: bg,
          border: s ? `${s.width}px solid ${hexToRgba(s.color, s.opacity)}` : undefined,
          overflow: node.clipContent ? 'hidden' : 'visible',
        }}
      >
        {node.childrenIds?.map(renderDomNode)}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-[#1A1A1A] z-50 flex flex-col">
      <div className="flex items-center justify-between px-4 h-12 bg-[#252525] border-b border-white/10 text-white">
        <div className="flex items-center gap-3">
          <span className="text-[12px] font-medium">
            {current ? current.name : 'Prototype Preview'}
          </span>
          <span className="text-[10.5px] text-white/50">Use ← / → keys · R to restart</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHints((v) => !v)}
            className={`flex items-center gap-1 px-2.5 h-7 rounded text-[11px] ${
              showHints ? 'bg-[#0D99FF] text-white' : 'hover:bg-white/10 text-white/80'
            }`}
            title="Highlight clickable hotspots"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Hotspots
          </button>
          {isMobile && (
            <button
              onClick={() => setShowDevice((v) => !v)}
              className={`flex items-center gap-1 px-2.5 h-7 rounded text-[11px] ${
                showDevice ? 'bg-white/15 text-white' : 'hover:bg-white/10 text-white/80'
              }`}
              title="Toggle device bezel"
            >
              <Smartphone className="w-3.5 h-3.5" />
              Bezel
            </button>
          )}
          {frames.length > 1 && (
            <>
              <button
                onClick={() => setIndex((i) => (i - 1 + frames.length) % frames.length)}
                className="p-1.5 rounded hover:bg-white/10"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[11px] text-white/70">
                {index + 1} / {frames.length}
              </span>
              <button
                onClick={() => setIndex((i) => (i + 1) % frames.length)}
                className="p-1.5 rounded hover:bg-white/10"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
          <button onClick={onClose} className="p-1.5 rounded hover:bg-white/10 ml-2">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center overflow-auto p-8">
        {current ? (
          <div
            className={`relative transition-all duration-300 ${
              isMobile && showDevice
                ? 'p-3 rounded-[54px] bg-[#0B0B0F] ring-4 ring-[#2A2A32] shadow-2xl'
                : 'shadow-2xl'
            }`}
            style={{
              transform: current.height > 700 ? 'scale(0.76)' : 'scale(1)',
            }}
          >
            <div
              className="relative"
              style={{
                width: current.width,
                height: current.height,
                borderRadius: current.cornerRadius,
                background: current.fills[0]?.color || '#FFFFFF',
                overflow: current.clipContent ? 'hidden' : 'visible',
              }}
            >
              {current.childrenIds?.map(renderDomNode)}
            </div>
          </div>
        ) : (
          <div className="text-white/60 text-[13px]">Add a Frame to preview your prototype.</div>
        )}
      </div>
    </div>
  );
};
