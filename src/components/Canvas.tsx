import React, { useEffect, useRef, useState } from 'react';
import { Check, Send, Trash2, X } from 'lucide-react';
import { useEditorStore } from '../store/useEditorStore';
import { NodeType, SceneNode, SnapGuide, VectorPoint } from '../types/scene';
import {
  boundsIntersect,
  clamp,
  getAbsoluteBounds,
  getAbsolutePosition,
  getSelectionBounds,
  hexToRgba,
  pointInBounds,
  round,
} from '../utils/geometry';

type HandleKey = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

interface DragState {
  kind: 'pan' | 'move' | 'resize' | 'rotate' | 'marquee' | 'create' | 'pencil';
  startClientX: number;
  startClientY: number;
  startWorldX: number;
  startWorldY: number;
  startViewportX: number;
  startViewportY: number;
  handle?: HandleKey;
  rotateCenter?: { x: number; y: number };
  startAngle?: number;
  nodeSnapshots: Record<
    string,
    { x: number; y: number; width: number; height: number; rotation: number; fontSize?: number }
  >;
  marqueeRect?: { x: number; y: number; width: number; height: number };
  createdId?: string;
  pencilPoints?: VectorPoint[];
}

const HANDLE_SIZE = 7;
const imageCache = new Map<string, HTMLImageElement>();

function getRadii(node: SceneNode, w: number, h: number): [number, number, number, number] {
  const maxR = Math.min(Math.abs(w) / 2, Math.abs(h) / 2);
  if (node.independentCorners && node.cornerRadii) {
    return [
      Math.min(Math.max(0, node.cornerRadii.tl), maxR),
      Math.min(Math.max(0, node.cornerRadii.tr), maxR),
      Math.min(Math.max(0, node.cornerRadii.br), maxR),
      Math.min(Math.max(0, node.cornerRadii.bl), maxR),
    ];
  }
  const r = Math.min(Math.max(0, node.cornerRadius || 0), maxR);
  return [r, r, r, r];
}

export const Canvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isAltPressed, setIsAltPressed] = useState(false);
  const [cursorStyle, setCursorStyle] = useState<string>('default');
  const [penPoints, setPenPoints] = useState<VectorPoint[]>([]);
  const [replyText, setReplyText] = useState('');
  const didAutoFit = useRef(false);

  const {
    theme,
    mode,
    rightTab,
    showRulers,
    showPixelGrid,
    activeTool,
    viewport,
    pages,
    activePageId,
    nodes,
    selectedIds,
    hoveredId,
    editingTextId,
    activeCommentId,
    snapGuides,
    setViewport,
    fitToScreen,
    setHoveredId,
    setEditingTextId,
    setActiveCommentId,
    setSnapGuides,
    setContextMenu,
    setTool,
    select,
    addToSelection,
    clearSelection,
    createNode,
    updateNode,
    updateNodesBulk,
    pushHistory,
    addCommentReply,
    toggleResolveComment,
    deleteSelected,
  } = useEditorStore();

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];

  // Auto-fit once on first mount so both sample frames sit nicely between sidebars
  useEffect(() => {
    if (!didAutoFit.current) {
      didAutoFit.current = true;
      fitToScreen();
    }
  }, [fitToScreen]);

  const screenToWorld = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const sx = clientX - (rect?.left || 0);
    const sy = clientY - (rect?.top || 0);
    return {
      x: (sx - viewport.x) / viewport.zoom,
      y: (sy - viewport.y) / viewport.zoom,
      sx,
      sy,
    };
  };

  // Hit-test topmost visible unlocked node
  const hitTestNode = (wx: number, wy: number, deep = false): string | null => {
    const searchList = (ids: string[]): string | null => {
      for (let i = ids.length - 1; i >= 0; i--) {
        const id = ids[i];
        const node = nodes[id];
        if (!node || !node.visible) continue;

        if (node.childrenIds && node.childrenIds.length > 0 && (deep || selectedIds.includes(id))) {
          const childHit = searchList(node.childrenIds);
          if (childHit) return childHit;
        }

        const b = getAbsoluteBounds(node, nodes);
        if ((node.type === 'frame' || node.type === 'section') && !node.parentId) {
          const labelHeight = 20 / viewport.zoom;
          if (
            wx >= b.x &&
            wx <= b.x + Math.min(b.width, 200 / viewport.zoom) &&
            wy >= b.y - labelHeight &&
            wy <= b.y
          ) {
            return id;
          }
        }
        if (pointInBounds(wx, wy, b)) {
          return id;
        }
      }
      return null;
    };

    return searchList(activePage.rootIds);
  };

  const getResizeHandles = (b: {
    x: number;
    y: number;
    width: number;
    height: number;
  }): Record<HandleKey, { x: number; y: number }> => ({
    nw: { x: b.x, y: b.y },
    n: { x: b.x + b.width / 2, y: b.y },
    ne: { x: b.x + b.width, y: b.y },
    e: { x: b.x + b.width, y: b.y + b.height / 2 },
    se: { x: b.x + b.width, y: b.y + b.height },
    s: { x: b.x + b.width / 2, y: b.y + b.height },
    sw: { x: b.x, y: b.y + b.height },
    w: { x: b.x, y: b.y + b.height / 2 },
  });

  const hitTestHandle = (wx: number, wy: number): HandleKey | null => {
    if (selectedIds.length === 0) return null;
    const b = getSelectionBounds(selectedIds, nodes);
    if (!b) return null;
    const handles = getResizeHandles(b);
    const tol = 7 / viewport.zoom;
    for (const [k, pos] of Object.entries(handles)) {
      if (Math.abs(wx - pos.x) <= tol && Math.abs(wy - pos.y) <= tol) {
        return k as HandleKey;
      }
    }
    return null;
  };

  const hitTestRotateHandle = (wx: number, wy: number): boolean => {
    if (selectedIds.length !== 1) return false;
    const b = getSelectionBounds(selectedIds, nodes);
    if (!b) return false;
    const rx = b.x + b.width / 2;
    const ry = b.y - 22 / viewport.zoom;
    const tol = 8 / viewport.zoom;
    return Math.hypot(wx - rx, wy - ry) <= tol;
  };

  const commitPenPath = (closed = false) => {
    if (penPoints.length < 2) {
      setPenPoints([]);
      return;
    }
    const minX = Math.min(...penPoints.map((p) => p.x));
    const minY = Math.min(...penPoints.map((p) => p.y));
    const maxX = Math.max(...penPoints.map((p) => p.x));
    const maxY = Math.max(...penPoints.map((p) => p.y));
    const rel = penPoints.map((p) => ({ x: p.x - minX, y: p.y - minY }));
    createNode(
      'vector',
      round(minX),
      round(minY),
      Math.max(12, round(maxX - minX)),
      Math.max(12, round(maxY - minY)),
      null,
      {
        name: 'Vector Path',
        vectorPoints: rel,
        vectorClosed: closed,
        fills: closed
          ? [{ id: `f_${Date.now()}`, type: 'solid', color: '#0D99FF', opacity: 0.2, visible: true }]
          : [],
      }
    );
    setPenPoints([]);
    setTool('move');
  };

  // Spacebar, Alt, and Pen commit keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space' && !e.repeat) setIsSpacePressed(true);
      if (e.key === 'Alt') setIsAltPressed(true);
      if (activeTool === 'pen' && penPoints.length >= 2) {
        if (e.key === 'Enter') commitPenPath(false);
        if (e.key === 'Escape') setPenPoints([]);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setIsSpacePressed(false);
      if (e.key === 'Alt') setIsAltPressed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [activeTool, penPoints]);

  // Main render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = window.devicePixelRatio || 1;
    const width = container.clientWidth;
    const height = container.clientHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background fill
    ctx.fillStyle = activePage.backgroundColor;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(viewport.x, viewport.y);
    ctx.scale(viewport.zoom, viewport.zoom);

    // Pixel grid
    if (showPixelGrid && viewport.zoom >= 1.5) {
      const step = viewport.zoom >= 4 ? 1 : 8;
      const startX = Math.floor(-viewport.x / viewport.zoom / step) * step;
      const endX = startX + width / viewport.zoom + step * 2;
      const startY = Math.floor(-viewport.y / viewport.zoom / step) * step;
      const endY = startY + height / viewport.zoom + step * 2;
      ctx.strokeStyle = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
      ctx.lineWidth = 1 / viewport.zoom;
      ctx.beginPath();
      for (let gx = startX; gx <= endX; gx += step) {
        ctx.moveTo(gx, startY);
        ctx.lineTo(gx, endY);
      }
      for (let gy = startY; gy <= endY; gy += step) {
        ctx.moveTo(startX, gy);
        ctx.lineTo(endX, gy);
      }
      ctx.stroke();
    }

    const drawNode = (id: string) => {
      const node = nodes[id];
      if (!node || !node.visible) return;
      const b = getAbsoluteBounds(node, nodes);

      ctx.save();
      ctx.globalAlpha = node.opacity;
      if (node.blendMode && node.blendMode !== 'source-over') {
        ctx.globalCompositeOperation = node.blendMode;
      }

      const cx = b.x + b.width / 2;
      const cy = b.y + b.height / 2;
      if (node.rotation !== 0 || node.flipX || node.flipY) {
        ctx.translate(cx, cy);
        if (node.rotation !== 0) ctx.rotate((node.rotation * Math.PI) / 180);
        if (node.flipX || node.flipY) ctx.scale(node.flipX ? -1 : 1, node.flipY ? -1 : 1);
        ctx.translate(-cx, -cy);
      }

      // Layer blur filter
      const blurEff = node.effects.find((e) => e.visible && e.type === 'layer-blur');
      if (blurEff) {
        ctx.filter = `blur(${blurEff.blur}px)`;
      }

      // Drop shadow
      const shadow = node.effects.find((e) => e.visible && e.type === 'drop-shadow');
      if (shadow && node.type !== 'comment') {
        ctx.shadowColor = hexToRgba(shadow.color, shadow.opacity);
        ctx.shadowBlur = shadow.blur * viewport.zoom;
        ctx.shadowOffsetX = shadow.x * viewport.zoom;
        ctx.shadowOffsetY = shadow.y * viewport.zoom;
      }

      const radii = getRadii(node, b.width, b.height);

      const traceShape = () => {
        ctx.beginPath();
        if (node.type === 'ellipse') {
          ctx.ellipse(
            b.x + b.width / 2,
            b.y + b.height / 2,
            Math.max(1, Math.abs(b.width) / 2),
            Math.max(1, Math.abs(b.height) / 2),
            0,
            0,
            Math.PI * 2
          );
        } else if (node.type === 'polygon') {
          const sides = 3;
          const rx = b.width / 2;
          const ry = b.height / 2;
          for (let i = 0; i < sides; i++) {
            const ang = (i * 2 * Math.PI) / sides - Math.PI / 2;
            const px = b.x + rx + rx * Math.cos(ang);
            const py = b.y + ry + ry * Math.sin(ang);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        } else if (node.type === 'star') {
          const spikes = 5;
          const outerR = Math.min(b.width, b.height) / 2;
          const innerR = outerR * 0.45;
          for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const ang = (i * Math.PI) / spikes - Math.PI / 2;
            const px = cx + r * Math.cos(ang);
            const py = cy + r * Math.sin(ang);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        } else {
          ctx.roundRect(b.x, b.y, b.width, b.height, radii);
        }
      };

      // Top-level frame label + Ready for dev badge
      if ((node.type === 'frame' || node.type === 'section') && !node.parentId) {
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.filter = 'none';
        const fontSize = Math.max(10, 11.5 / viewport.zoom);
        ctx.font = `500 ${fontSize}px Inter, sans-serif`;
        ctx.fillStyle = selectedIds.includes(id)
          ? mode === 'dev' ? '#14AE5C' : '#0D99FF'
          : node.autoLayout?.enabled
          ? '#0D99FF'
          : theme === 'dark'
          ? '#A0A0A0'
          : '#757575';
        ctx.textBaseline = 'bottom';
        const suffix = node.autoLayout?.enabled
          ? node.autoLayout.direction === 'grid'
            ? ' (Grid)'
            : ' (Auto Layout)'
          : '';
        const titleText = node.name + suffix;
        ctx.fillText(titleText, b.x, b.y - 6 / viewport.zoom);

        if (node.readyForDev) {
          const titleW = ctx.measureText(titleText).width;
          const badgeText = 'Ready for dev';
          const bfs = Math.max(8.5, 9.5 / viewport.zoom);
          ctx.font = `600 ${bfs}px Inter, sans-serif`;
          const bw = ctx.measureText(badgeText).width + 10 / viewport.zoom;
          const bh = 16 / viewport.zoom;
          const bx = b.x + titleW + 8 / viewport.zoom;
          const by = b.y - bh - 4 / viewport.zoom;
          ctx.fillStyle = '#14AE5C';
          ctx.beginPath();
          ctx.roundRect(bx, by, bw, bh, 4 / viewport.zoom);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.textBaseline = 'middle';
          ctx.fillText(badgeText, bx + 5 / viewport.zoom, by + bh / 2);
        }
        ctx.restore();
      }

      if (node.type === 'comment') {
        ctx.shadowColor = 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = node.commentResolved ? '#14AE5C' : '#0D99FF';
        ctx.beginPath();
        ctx.arc(b.x + 14, b.y + 14, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.commentResolved ? '✓' : 'Y', b.x + 14, b.y + 14.5);
        ctx.textAlign = 'left';
      } else if (node.type === 'line' || node.type === 'arrow') {
        ctx.shadowColor = 'transparent';
        const st = node.strokes.find((s) => s.visible);
        ctx.strokeStyle = st ? hexToRgba(st.color, st.opacity) : '#1E1E1E';
        ctx.lineWidth = st ? st.width : 2;
        if (st?.dashed) ctx.setLineDash([st.width * 3, st.width * 2]);
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x + b.width, b.y + b.height);
        ctx.stroke();
        ctx.setLineDash([]);
        if (node.type === 'arrow') {
          const ang = Math.atan2(b.height, b.width);
          const headLen = Math.max(10, (st?.width || 2) * 4);
          ctx.beginPath();
          ctx.moveTo(b.x + b.width, b.y + b.height);
          ctx.lineTo(
            b.x + b.width - headLen * Math.cos(ang - Math.PI / 6),
            b.y + b.height - headLen * Math.sin(ang - Math.PI / 6)
          );
          ctx.moveTo(b.x + b.width, b.y + b.height);
          ctx.lineTo(
            b.x + b.width - headLen * Math.cos(ang + Math.PI / 6),
            b.y + b.height - headLen * Math.sin(ang + Math.PI / 6)
          );
          ctx.stroke();
        }
      } else if (node.type === 'vector' && node.vectorPoints?.length) {
        ctx.shadowColor = 'transparent';
        ctx.beginPath();
        node.vectorPoints.forEach((p, idx) => {
          const px = b.x + p.x;
          const py = b.y + p.y;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        if (node.vectorClosed) ctx.closePath();
        for (const f of node.fills) {
          if (!f.visible) continue;
          ctx.fillStyle = hexToRgba(f.color, f.opacity);
          ctx.fill();
        }
        const st = node.strokes.find((s) => s.visible);
        if (st) {
          ctx.strokeStyle = hexToRgba(st.color, st.opacity);
          ctx.lineWidth = st.width;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          if (st.dashed) ctx.setLineDash([st.width * 3, st.width * 2]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else if (node.type === 'image' && node.imageSrc) {
        let img = imageCache.get(node.imageSrc);
        if (!img) {
          img = new Image();
          img.src = node.imageSrc;
          img.onload = () => setViewport({});
          imageCache.set(node.imageSrc, img);
        }
        if (img.complete && img.naturalWidth > 0) {
          ctx.save();
          traceShape();
          ctx.clip();
          ctx.drawImage(img, b.x, b.y, b.width, b.height);
          ctx.restore();
        }
      } else if (node.type === 'text' && node.text) {
        if (editingTextId !== id) {
          ctx.shadowColor = 'transparent';
          const fill = node.fills.find((f) => f.visible);
          ctx.fillStyle = fill ? hexToRgba(fill.color, fill.opacity) : '#1E1E1E';
          ctx.font = `${node.text.fontWeight} ${node.text.fontSize}px ${node.text.fontFamily}, Inter, sans-serif`;
          ctx.textBaseline = 'top';
          ctx.textAlign = node.text.textAlign;

          const transformCase = (s: string) => {
            if (node.text?.textCase === 'upper') return s.toUpperCase();
            if (node.text?.textCase === 'lower') return s.toLowerCase();
            if (node.text?.textCase === 'title') {
              return s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());
            }
            return s;
          };
          const rawText = transformCase(node.text.content);
          const words = rawText.split(' ');
          const lines: string[] = [];
          let current = '';
          const maxWidth = Math.max(40, b.width);
          for (const w of words) {
            const test = current ? `${current} ${w}` : w;
            if (ctx.measureText(test).width > maxWidth && current) {
              lines.push(current);
              current = w;
            } else {
              current = test;
            }
          }
          if (current) lines.push(current);

          const drawX =
            node.text.textAlign === 'center'
              ? b.x + b.width / 2
              : node.text.textAlign === 'right'
              ? b.x + b.width
              : b.x;
          const lh = node.text.lineHeight || node.text.fontSize * 1.3;
          lines.forEach((line, idx) => {
            const ly = b.y + idx * lh;
            ctx.fillText(line, drawX, ly);
            if (node.text?.underline || node.text?.strikethrough) {
              const lw = ctx.measureText(line).width;
              const startX =
                node.text.textAlign === 'center'
                  ? drawX - lw / 2
                  : node.text.textAlign === 'right'
                  ? drawX - lw
                  : drawX;
              ctx.strokeStyle = fill ? hexToRgba(fill.color, fill.opacity) : '#1E1E1E';
              ctx.lineWidth = Math.max(1, node.text.fontSize / 14);
              if (node.text.underline) {
                ctx.beginPath();
                ctx.moveTo(startX, ly + node.text.fontSize + 1);
                ctx.lineTo(startX + lw, ly + node.text.fontSize + 1);
                ctx.stroke();
              }
              if (node.text.strikethrough) {
                ctx.beginPath();
                ctx.moveTo(startX, ly + node.text.fontSize * 0.55);
                ctx.lineTo(startX + lw, ly + node.text.fontSize * 0.55);
                ctx.stroke();
              }
            }
          });
          ctx.textAlign = 'left';
        }
      } else if (node.type !== 'group') {
        for (const f of node.fills) {
          if (!f.visible) continue;
          traceShape();
          if (f.type === 'linear') {
            const rad = ((f.angle ?? 135) * Math.PI) / 180;
            const dx = Math.cos(rad) * b.width * 0.5;
            const dy = Math.sin(rad) * b.height * 0.5;
            const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
            grad.addColorStop(0, hexToRgba(f.color, f.opacity));
            grad.addColorStop(1, hexToRgba(f.secondaryColor || '#9747FF', f.opacity));
            ctx.fillStyle = grad;
          } else if (f.type === 'radial') {
            const rad = Math.max(b.width, b.height) * 0.55;
            const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
            grad.addColorStop(0, hexToRgba(f.color, f.opacity));
            grad.addColorStop(1, hexToRgba(f.secondaryColor || '#9747FF', f.opacity));
            ctx.fillStyle = grad;
          } else if (f.type === 'angular' && typeof ctx.createConicGradient === 'function') {
            const startRad = ((f.angle ?? 0) * Math.PI) / 180;
            const grad = ctx.createConicGradient(startRad, cx, cy);
            grad.addColorStop(0, hexToRgba(f.color, f.opacity));
            grad.addColorStop(0.5, hexToRgba(f.secondaryColor || '#9747FF', f.opacity));
            grad.addColorStop(1, hexToRgba(f.color, f.opacity));
            ctx.fillStyle = grad;
          } else {
            ctx.fillStyle = hexToRgba(f.color, f.opacity);
          }
          ctx.fill();
        }

        ctx.shadowColor = 'transparent';
        ctx.filter = 'none';

        for (const st of node.strokes) {
          if (!st.visible) continue;
          ctx.save();
          traceShape();
          ctx.strokeStyle = hexToRgba(st.color, st.opacity);
          ctx.lineWidth = st.width;
          if (st.dashed) ctx.setLineDash([st.width * 3, st.width * 2]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
      }

      // Draw children (with Boolean Op compositing support)
      if (node.childrenIds && node.childrenIds.length > 0) {
        ctx.save();
        if (node.clipContent) {
          traceShape();
          ctx.clip();
        }
        ctx.shadowColor = 'transparent';
        ctx.filter = 'none';
        if (node.booleanOp) {
          const opMap: Record<string, GlobalCompositeOperation> = {
            union: 'source-over',
            subtract: 'destination-out',
            intersect: 'source-in',
            exclude: 'xor',
          };
          node.childrenIds.forEach((cid, i) => {
            if (i > 0) ctx.globalCompositeOperation = opMap[node.booleanOp!];
            drawNode(cid);
          });
        } else {
          for (const cid of node.childrenIds) drawNode(cid);
        }
        ctx.restore();
      }

      // Layout Grid Overlay
      if (node.layoutGrids?.length) {
        ctx.save();
        traceShape();
        ctx.clip();
        ctx.shadowColor = 'transparent';
        for (const lg of node.layoutGrids) {
          if (!lg.visible) continue;
          ctx.fillStyle = hexToRgba(lg.color, lg.opacity);
          if (lg.pattern === 'columns') {
            const avail = b.width - lg.margin * 2 - lg.gutter * (lg.count - 1);
            const colW = avail / lg.count;
            for (let i = 0; i < lg.count; i++) {
              ctx.fillRect(b.x + lg.margin + i * (colW + lg.gutter), b.y, colW, b.height);
            }
          } else if (lg.pattern === 'rows') {
            const avail = b.height - lg.margin * 2 - lg.gutter * (lg.count - 1);
            const rowH = avail / lg.count;
            for (let i = 0; i < lg.count; i++) {
              ctx.fillRect(b.x, b.y + lg.margin + i * (rowH + lg.gutter), b.width, rowH);
            }
          } else {
            ctx.strokeStyle = hexToRgba(lg.color, lg.opacity);
            ctx.lineWidth = 1 / viewport.zoom;
            for (let gx = 0; gx < b.width; gx += lg.size) {
              ctx.beginPath();
              ctx.moveTo(b.x + gx, b.y);
              ctx.lineTo(b.x + gx, b.y + b.height);
              ctx.stroke();
            }
            for (let gy = 0; gy < b.height; gy += lg.size) {
              ctx.beginPath();
              ctx.moveTo(b.x, b.y + gy);
              ctx.lineTo(b.x + b.width, b.y + gy);
              ctx.stroke();
            }
          }
        }
        ctx.restore();
      }

      ctx.restore();
    };

    for (const rootId of activePage.rootIds) {
      drawNode(rootId);
    }

    // Active Pen tool preview
    if (activeTool === 'pen' && penPoints.length > 0) {
      ctx.save();
      ctx.strokeStyle = '#0D99FF';
      ctx.lineWidth = 2 / viewport.zoom;
      ctx.beginPath();
      penPoints.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      for (const p of penPoints) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4 / viewport.zoom, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Prototype noodles
    if (rightTab === 'prototype') {
      for (const node of Object.values(nodes)) {
        if (node.prototype?.targetId && nodes[node.prototype.targetId] && node.visible) {
          const from = getAbsoluteBounds(node, nodes);
          const to = getAbsoluteBounds(nodes[node.prototype.targetId], nodes);
          const sx = from.x + from.width;
          const sy = from.y + from.height / 2;
          const ex = to.x;
          const ey = to.y + to.height / 2;
          const cpOffset = Math.max(80, Math.abs(ex - sx) * 0.45);
          ctx.save();
          ctx.strokeStyle = '#0D99FF';
          ctx.lineWidth = 2 / viewport.zoom;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.bezierCurveTo(sx + cpOffset, sy, ex - cpOffset, ey, ex, ey);
          ctx.stroke();
          ctx.fillStyle = '#0D99FF';
          ctx.beginPath();
          ctx.arc(sx, sy, 4 / viewport.zoom, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Alt distance measuring overlay
    if (isAltPressed && selectedIds.length === 1 && hoveredId && hoveredId !== selectedIds[0]) {
      const a = getAbsoluteBounds(nodes[selectedIds[0]], nodes);
      const b = getAbsoluteBounds(nodes[hoveredId], nodes);
      ctx.save();
      ctx.strokeStyle = '#F24822';
      ctx.fillStyle = '#F24822';
      ctx.lineWidth = 1 / viewport.zoom;

      // Horizontal gap
      if (a.x + a.width < b.x) {
        const y = a.y + a.height / 2;
        const dist = Math.round(b.x - (a.x + a.width));
        ctx.beginPath();
        ctx.moveTo(a.x + a.width, y);
        ctx.lineTo(b.x, y);
        ctx.stroke();
        ctx.font = `600 ${10 / viewport.zoom}px Inter, sans-serif`;
        ctx.fillText(`${dist}`, (a.x + a.width + b.x) / 2 - 6 / viewport.zoom, y - 6 / viewport.zoom);
      } else if (b.x + b.width < a.x) {
        const y = a.y + a.height / 2;
        const dist = Math.round(a.x - (b.x + b.width));
        ctx.beginPath();
        ctx.moveTo(b.x + b.width, y);
        ctx.lineTo(a.x, y);
        ctx.stroke();
        ctx.font = `600 ${10 / viewport.zoom}px Inter, sans-serif`;
        ctx.fillText(`${dist}`, (b.x + b.width + a.x) / 2 - 6 / viewport.zoom, y - 6 / viewport.zoom);
      }
      ctx.strokeRect(b.x, b.y, b.width, b.height);
      ctx.restore();
    }

    // Hover outline
    if (hoveredId && !selectedIds.includes(hoveredId) && nodes[hoveredId]?.visible && !isAltPressed) {
      const hb = getAbsoluteBounds(nodes[hoveredId], nodes);
      const isComp = nodes[hoveredId].type === 'component';
      ctx.save();
      ctx.strokeStyle = mode === 'dev' ? '#14AE5C' : isComp ? '#9747FF' : '#0D99FF';
      ctx.lineWidth = 1.5 / viewport.zoom;
      ctx.strokeRect(hb.x, hb.y, hb.width, hb.height);
      ctx.restore();
    }

    // Snap guides
    if (snapGuides.length > 0) {
      ctx.save();
      ctx.strokeStyle = '#F24822';
      ctx.lineWidth = 1 / viewport.zoom;
      ctx.beginPath();
      for (const g of snapGuides) {
        if (g.axis === 'x') {
          ctx.moveTo(g.position, g.start);
          ctx.lineTo(g.position, g.end);
        } else {
          ctx.moveTo(g.start, g.position);
          ctx.lineTo(g.end, g.position);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // Selection bounding box, 8 handles, rotation handle & dimensions pill
    if (selectedIds.length > 0) {
      const sb = getSelectionBounds(selectedIds, nodes);
      if (sb) {
        const single = selectedIds.length === 1 ? nodes[selectedIds[0]] : null;
        const accent =
          mode === 'dev'
            ? '#14AE5C'
            : single?.type === 'component'
            ? '#9747FF'
            : '#0D99FF';

        ctx.save();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.5 / viewport.zoom;
        ctx.strokeRect(sb.x, sb.y, sb.width, sb.height);

        // Rotation handle stem + circle for single node
        if (single) {
          const rx = sb.x + sb.width / 2;
          const ry = sb.y - 22 / viewport.zoom;
          ctx.beginPath();
          ctx.moveTo(rx, sb.y);
          ctx.lineTo(rx, ry);
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(rx, ry, 4 / viewport.zoom, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // 8 resize handles
        const hs = HANDLE_SIZE / viewport.zoom;
        const handles = getResizeHandles(sb);
        ctx.fillStyle = '#FFFFFF';
        for (const h of Object.values(handles)) {
          ctx.fillRect(h.x - hs / 2, h.y - hs / 2, hs, hs);
          ctx.strokeRect(h.x - hs / 2, h.y - hs / 2, hs, hs);
        }

        // Dimensions pill
        const label = `${Math.round(sb.width)} × ${Math.round(sb.height)}`;
        const fs = 10.5 / viewport.zoom;
        ctx.font = `600 ${fs}px Inter, sans-serif`;
        const tw = ctx.measureText(label).width;
        const px = 6 / viewport.zoom;
        const ph = 18 / viewport.zoom;
        const pillX = sb.x + sb.width / 2 - (tw + px * 2) / 2;
        const pillY = sb.y + sb.height + 8 / viewport.zoom;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, tw + px * 2, ph, 4 / viewport.zoom);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, sb.x + sb.width / 2, pillY + ph / 2);
        ctx.restore();
      }
    }

    // Marquee rectangle
    if (dragRef.current?.kind === 'marquee' && dragRef.current.marqueeRect) {
      const m = dragRef.current.marqueeRect;
      ctx.save();
      ctx.fillStyle = 'rgba(13, 153, 255, 0.1)';
      ctx.strokeStyle = '#0D99FF';
      ctx.lineWidth = 1 / viewport.zoom;
      ctx.fillRect(m.x, m.y, m.width, m.height);
      ctx.strokeRect(m.x, m.y, m.width, m.height);
      ctx.restore();
    }

    ctx.restore();

    // Rulers
    if (showRulers) {
      const rulerSize = 18;
      const rulerBg = theme === 'dark' ? '#252525' : '#FBFBFB';
      const rulerBorder = theme === 'dark' ? '#383838' : '#E6E6E6';
      const rulerText = theme === 'dark' ? '#8A8A8A' : '#9E9E9E';
      ctx.fillStyle = rulerBg;
      ctx.fillRect(0, 0, width, rulerSize);
      ctx.fillRect(0, 0, rulerSize, height);
      ctx.strokeStyle = rulerBorder;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, rulerSize - 0.5);
      ctx.lineTo(width, rulerSize - 0.5);
      ctx.moveTo(rulerSize - 0.5, 0);
      ctx.lineTo(rulerSize - 0.5, height);
      ctx.stroke();

      const step = viewport.zoom < 0.35 ? 200 : viewport.zoom < 0.7 ? 100 : viewport.zoom < 1.5 ? 50 : 25;
      ctx.fillStyle = rulerText;
      ctx.font = '500 9px Inter, sans-serif';
      ctx.textBaseline = 'top';
      const startWX = Math.floor(-viewport.x / viewport.zoom / step) * step;
      const endWX = startWX + width / viewport.zoom + step;
      for (let wx = startWX; wx <= endWX; wx += step) {
        const sx = wx * viewport.zoom + viewport.x;
        if (sx < rulerSize) continue;
        ctx.fillText(String(wx), sx + 2, 4);
      }
      const startWY = Math.floor(-viewport.y / viewport.zoom / step) * step;
      const endWY = startWY + height / viewport.zoom + step;
      for (let wy = startWY; wy <= endWY; wy += step) {
        const sy = wy * viewport.zoom + viewport.y;
        if (sy < rulerSize) continue;
        ctx.save();
        ctx.translate(10, sy + 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(String(wy), 0, -6);
        ctx.restore();
      }
    }
  }, [
    theme,
    mode,
    rightTab,
    showRulers,
    showPixelGrid,
    viewport,
    activePage,
    nodes,
    selectedIds,
    hoveredId,
    editingTextId,
    snapGuides,
    isAltPressed,
    activeTool,
    penPoints,
  ]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setViewport({}));
    ro.observe(el);
    return () => ro.disconnect();
  }, [setViewport]);

  const computeSnap = (
    movingId: string,
    targetX: number,
    targetY: number,
    w: number,
    h: number
  ): { x: number; y: number; guides: SnapGuide[] } => {
    const tol = 6 / viewport.zoom;
    let snappedX = targetX;
    let snappedY = targetY;
    const guides: SnapGuide[] = [];
    const movingNode = nodes[movingId];
    if (!movingNode) return { x: targetX, y: targetY, guides };
    const siblingIds = movingNode.parentId
      ? nodes[movingNode.parentId]?.childrenIds || []
      : activePage.rootIds;

    for (const sid of siblingIds) {
      if (sid === movingId || !nodes[sid]?.visible) continue;
      const s = nodes[sid];
      const xChecks: Array<[number, number]> = [
        [targetX, s.x],
        [targetX + w, s.x + s.width],
        [targetX + w / 2, s.x + s.width / 2],
      ];
      for (const [mv, sv] of xChecks) {
        if (Math.abs(mv - sv) <= tol) {
          snappedX = targetX + (sv - mv);
          const absP = movingNode.parentId ? getAbsolutePosition(nodes[movingNode.parentId], nodes) : { x: 0, y: 0 };
          guides.push({
            axis: 'x',
            position: absP.x + sv,
            start: absP.y + Math.min(targetY, s.y) - 20,
            end: absP.y + Math.max(targetY + h, s.y + s.height) + 20,
          });
          break;
        }
      }
      const yChecks: Array<[number, number]> = [
        [targetY, s.y],
        [targetY + h, s.y + s.height],
        [targetY + h / 2, s.y + s.height / 2],
      ];
      for (const [mv, sv] of yChecks) {
        if (Math.abs(mv - sv) <= tol) {
          snappedY = targetY + (sv - mv);
          const absP = movingNode.parentId ? getAbsolutePosition(nodes[movingNode.parentId], nodes) : { x: 0, y: 0 };
          guides.push({
            axis: 'y',
            position: absP.y + sv,
            start: absP.x + Math.min(targetX, s.x) - 20,
            end: absP.x + Math.max(targetX + w, s.x + s.width) + 20,
          });
          break;
        }
      }
    }
    return { x: snappedX, y: snappedY, guides: guides.slice(0, 4) };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button === 2) return; // handled by context menu
    setContextMenu(null);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const { x: wx, y: wy } = screenToWorld(e.clientX, e.clientY);

    if (e.button === 1 || isSpacePressed || activeTool === 'hand') {
      dragRef.current = {
        kind: 'pan',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorldX: wx,
        startWorldY: wy,
        startViewportX: viewport.x,
        startViewportY: viewport.y,
        nodeSnapshots: {},
      };
      setCursorStyle('grabbing');
      return;
    }

    // Pen tool (click to add vertices, click first vertex to close)
    if (activeTool === 'pen') {
      if (penPoints.length >= 2 && Math.hypot(wx - penPoints[0].x, wy - penPoints[0].y) < 12 / viewport.zoom) {
        commitPenPath(true);
        return;
      }
      setPenPoints((prev) => [...prev, { x: round(wx), y: round(wy) }]);
      return;
    }

    // Pencil freehand tool
    if (activeTool === 'pencil') {
      dragRef.current = {
        kind: 'pencil',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorldX: wx,
        startWorldY: wy,
        startViewportX: viewport.x,
        startViewportY: viewport.y,
        nodeSnapshots: {},
        pencilPoints: [{ x: wx, y: wy }],
      };
      return;
    }

    // Creation tools
    if (activeTool !== 'move' && activeTool !== 'scale') {
      if (activeTool === 'comment') {
        const id = createNode('comment', round(wx - 14), round(wy - 14), 28, 28, null);
        setActiveCommentId(id);
        setTool('move');
        return;
      }
      if (activeTool === 'text') {
        const id = createNode('text', round(wx), round(wy), 180, 32, null);
        setEditingTextId(id);
        setTool('move');
        return;
      }
      const id = createNode(activeTool as NodeType, round(wx), round(wy), 12, 12, null);
      dragRef.current = {
        kind: 'create',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorldX: wx,
        startWorldY: wy,
        startViewportX: viewport.x,
        startViewportY: viewport.y,
        nodeSnapshots: {},
        createdId: id,
      };
      return;
    }

    // Rotate handle
    if (hitTestRotateHandle(wx, wy) && selectedIds.length === 1) {
      const b = getSelectionBounds(selectedIds, nodes)!;
      const cx = b.x + b.width / 2;
      const cy = b.y + b.height / 2;
      const n = nodes[selectedIds[0]];
      dragRef.current = {
        kind: 'rotate',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorldX: wx,
        startWorldY: wy,
        startViewportX: viewport.x,
        startViewportY: viewport.y,
        rotateCenter: { x: cx, y: cy },
        startAngle: Math.atan2(wy - cy, wx - cx) * (180 / Math.PI) - n.rotation,
        nodeSnapshots: {
          [n.id]: { x: n.x, y: n.y, width: n.width, height: n.height, rotation: n.rotation },
        },
      };
      return;
    }

    // Resize handle
    const handle = hitTestHandle(wx, wy);
    if (handle) {
      const snaps: DragState['nodeSnapshots'] = {};
      for (const id of selectedIds) {
        const n = nodes[id];
        if (n) {
          snaps[id] = {
            x: n.x,
            y: n.y,
            width: n.width,
            height: n.height,
            rotation: n.rotation,
            fontSize: n.text?.fontSize,
          };
        }
      }
      dragRef.current = {
        kind: 'resize',
        handle,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorldX: wx,
        startWorldY: wy,
        startViewportX: viewport.x,
        startViewportY: viewport.y,
        nodeSnapshots: snaps,
      };
      return;
    }

    // Node hit test
    const hit = hitTestNode(wx, wy, e.ctrlKey || e.metaKey);
    if (hit) {
      const node = nodes[hit];
      if (node.type === 'comment') {
        select([hit]);
        setActiveCommentId(activeCommentId === hit ? null : hit);
        return;
      }
      setActiveCommentId(null);
      if (node.locked) return;
      let nextSelected = selectedIds;
      if (e.shiftKey) {
        addToSelection(hit);
        nextSelected = selectedIds.includes(hit)
          ? selectedIds.filter((i) => i !== hit)
          : [...selectedIds, hit];
      } else if (!selectedIds.includes(hit)) {
        select([hit]);
        nextSelected = [hit];
      }
      const snaps: DragState['nodeSnapshots'] = {};
      for (const id of nextSelected) {
        const n = nodes[id];
        if (n && !n.locked) {
          snaps[id] = { x: n.x, y: n.y, width: n.width, height: n.height, rotation: n.rotation };
        }
      }
      dragRef.current = {
        kind: 'move',
        startClientX: e.clientX,
        startClientY: e.clientY,
        startWorldX: wx,
        startWorldY: wy,
        startViewportX: viewport.x,
        startViewportY: viewport.y,
        nodeSnapshots: snaps,
      };
      return;
    }

    clearSelection();
    dragRef.current = {
      kind: 'marquee',
      startClientX: e.clientX,
      startClientY: e.clientY,
      startWorldX: wx,
      startWorldY: wy,
      startViewportX: viewport.x,
      startViewportY: viewport.y,
      nodeSnapshots: {},
      marqueeRect: { x: wx, y: wy, width: 0, height: 0 },
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x: wx, y: wy } = screenToWorld(e.clientX, e.clientY);
    const drag = dragRef.current;

    if (!drag) {
      if (isSpacePressed || activeTool === 'hand') {
        setCursorStyle('grab');
      } else if (activeTool !== 'move' && activeTool !== 'scale') {
        setCursorStyle('crosshair');
      } else if (hitTestRotateHandle(wx, wy)) {
        setCursorStyle('grab');
      } else {
        const h = hitTestHandle(wx, wy);
        if (h === 'nw' || h === 'se') setCursorStyle('nwse-resize');
        else if (h === 'ne' || h === 'sw') setCursorStyle('nesw-resize');
        else if (h === 'n' || h === 's') setCursorStyle('ns-resize');
        else if (h === 'e' || h === 'w') setCursorStyle('ew-resize');
        else setCursorStyle('default');
      }
      setHoveredId(hitTestNode(wx, wy, e.ctrlKey || e.metaKey));
      return;
    }

    if (drag.kind === 'pan') {
      setViewport({
        x: drag.startViewportX + (e.clientX - drag.startClientX),
        y: drag.startViewportY + (e.clientY - drag.startClientY),
      });
      return;
    }

    if (drag.kind === 'pencil' && drag.pencilPoints) {
      const last = drag.pencilPoints[drag.pencilPoints.length - 1];
      if (Math.hypot(wx - last.x, wy - last.y) > 4 / viewport.zoom) {
        drag.pencilPoints.push({ x: wx, y: wy });
        setPenPoints([...drag.pencilPoints]);
      }
      return;
    }

    if (drag.kind === 'rotate' && drag.rotateCenter) {
      const id = Object.keys(drag.nodeSnapshots)[0];
      const angle = Math.atan2(wy - drag.rotateCenter.y, wx - drag.rotateCenter.x) * (180 / Math.PI) - (drag.startAngle || 0);
      const snapped = e.shiftKey ? Math.round(angle / 15) * 15 : Math.round(angle);
      updateNode(id, { rotation: snapped });
      return;
    }

    if (drag.kind === 'create' && drag.createdId) {
      const rx = Math.min(drag.startWorldX, wx);
      const ry = Math.min(drag.startWorldY, wy);
      const rw = Math.max(8, Math.abs(wx - drag.startWorldX));
      const rh = Math.max(8, Math.abs(wy - drag.startWorldY));
      updateNode(drag.createdId, {
        x: round(rx),
        y: round(ry),
        width: round(rw),
        height: round(rh),
      });
      return;
    }

    if (drag.kind === 'move') {
      const dx = wx - drag.startWorldX;
      const dy = wy - drag.startWorldY;
      const ids = Object.keys(drag.nodeSnapshots);
      if (ids.length === 1) {
        const id = ids[0];
        const snap = drag.nodeSnapshots[id];
        const { x, y, guides } = computeSnap(id, snap.x + dx, snap.y + dy, snap.width, snap.height);
        setSnapGuides(guides);
        updateNode(id, { x: round(x), y: round(y) });
      } else {
        setSnapGuides([]);
        updateNodesBulk(
          ids.map((id) => ({
            id,
            patch: { x: round(drag.nodeSnapshots[id].x + dx), y: round(drag.nodeSnapshots[id].y + dy) },
          }))
        );
      }
      return;
    }

    if (drag.kind === 'resize' && drag.handle) {
      const dx = wx - drag.startWorldX;
      const dy = wy - drag.startWorldY;
      const updates: Array<{ id: string; patch: Partial<SceneNode> }> = [];
      for (const [id, snap] of Object.entries(drag.nodeSnapshots)) {
        const node = nodes[id];
        let nx = snap.x;
        let ny = snap.y;
        let nw = snap.width;
        let nh = snap.height;
        if (drag.handle.includes('e')) nw = Math.max(8, snap.width + dx);
        if (drag.handle.includes('s')) nh = Math.max(8, snap.height + dy);
        if (drag.handle.includes('w')) {
          nw = Math.max(8, snap.width - dx);
          nx = snap.x + (snap.width - nw);
        }
        if (drag.handle.includes('n')) {
          nh = Math.max(8, snap.height - dy);
          ny = snap.y + (snap.height - nh);
        }
        if (e.shiftKey || node?.lockAspect || activeTool === 'scale') {
          const ratio = snap.width / Math.max(1, snap.height);
          nh = Math.max(8, nw / ratio);
        }
        const patch: Partial<SceneNode> = {
          x: round(nx),
          y: round(ny),
          width: round(nw),
          height: round(nh),
        };
        if (activeTool === 'scale' && node?.text && snap.fontSize) {
          const scaleFactor = nw / Math.max(1, snap.width);
          patch.text = {
            ...node.text,
            fontSize: Math.max(8, Math.round(snap.fontSize * scaleFactor)),
            lineHeight: Math.max(10, Math.round(snap.fontSize * scaleFactor * 1.25)),
          };
        }
        updates.push({ id, patch });
      }
      updateNodesBulk(updates);
      return;
    }

    if (drag.kind === 'marquee') {
      const rect = {
        x: Math.min(drag.startWorldX, wx),
        y: Math.min(drag.startWorldY, wy),
        width: Math.abs(wx - drag.startWorldX),
        height: Math.abs(wy - drag.startWorldY),
      };
      drag.marqueeRect = rect;
      const hits: string[] = [];
      for (const rid of activePage.rootIds) {
        const node = nodes[rid];
        if (!node || !node.visible || node.locked) continue;
        if (boundsIntersect(rect, getAbsoluteBounds(node, nodes))) hits.push(rid);
      }
      select(hits);
    }
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    if (!drag) return;
    if (drag.kind === 'pencil' && drag.pencilPoints && drag.pencilPoints.length >= 2) {
      const pts = drag.pencilPoints;
      const minX = Math.min(...pts.map((p) => p.x));
      const minY = Math.min(...pts.map((p) => p.y));
      const maxX = Math.max(...pts.map((p) => p.x));
      const maxY = Math.max(...pts.map((p) => p.y));
      createNode(
        'vector',
        round(minX),
        round(minY),
        Math.max(10, round(maxX - minX)),
        Math.max(10, round(maxY - minY)),
        null,
        {
          name: 'Pencil Stroke',
          vectorPoints: pts.map((p) => ({ x: p.x - minX, y: p.y - minY })),
          vectorClosed: false,
        }
      );
      setPenPoints([]);
    }
    if (drag.kind === 'move' || drag.kind === 'resize' || drag.kind === 'rotate') {
      pushHistory();
    }
    if (drag.kind === 'create' && drag.createdId) {
      const n = nodes[drag.createdId];
      if (n && n.width < 16 && n.height < 16) {
        updateNode(
          drag.createdId,
          {
            width: n.type === 'frame' ? 390 : n.type === 'section' ? 480 : 120,
            height: n.type === 'frame' ? 844 : n.type === 'section' ? 320 : 100,
          },
          true
        );
      }
      setTool('move');
    }
    setSnapGuides([]);
    dragRef.current = null;
    setCursorStyle(isSpacePressed || activeTool === 'hand' ? 'grab' : 'default');
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x: wx, y: wy } = screenToWorld(e.clientX, e.clientY);
    const hit = hitTestNode(wx, wy, true);
    if (!hit) return;
    select([hit]);
    if (nodes[hit].type === 'text') setEditingTextId(hit);
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const { x: wx, y: wy } = screenToWorld(e.clientX, e.clientY);
    const hit = hitTestNode(wx, wy, e.ctrlKey || e.metaKey);
    if (hit && !selectedIds.includes(hit)) select([hit]);
    setContextMenu({ x: e.clientX, y: e.clientY, nodeId: hit });
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      const rect = containerRef.current?.getBoundingClientRect();
      const mx = e.clientX - (rect?.left || 0);
      const my = e.clientY - (rect?.top || 0);
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      const nextZoom = clamp(viewport.zoom * factor, 0.1, 8);
      const wx = (mx - viewport.x) / viewport.zoom;
      const wy = (my - viewport.y) / viewport.zoom;
      setViewport({
        zoom: nextZoom,
        x: mx - wx * nextZoom,
        y: my - wy * nextZoom,
      });
    } else {
      setViewport({ x: viewport.x - e.deltaX, y: viewport.y - e.deltaY });
    }
  };

  const editingNode = editingTextId ? nodes[editingTextId] : null;
  const editingPos = editingNode ? getAbsoluteBounds(editingNode, nodes) : null;
  const activeComment = activeCommentId ? nodes[activeCommentId] : null;
  const commentPos = activeComment ? getAbsoluteBounds(activeComment, nodes) : null;

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden">
      <canvas
        ref={canvasRef}
        style={{ cursor: cursorStyle }}
        className="block w-full h-full touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
        onWheel={handleWheel}
      />

      {activeTool === 'pen' && (
        <div className="figma-island fixed top-4 left-1/2 -translate-x-1/2 px-3 py-1.5 flex items-center gap-2 z-30 text-[11px]">
          <span>Click to add points · Click start dot to close</span>
          {penPoints.length >= 2 && (
            <button
              onClick={() => commitPenPath(false)}
              className="px-2 py-0.5 rounded bg-[#0D99FF] text-white font-medium"
            >
              Done
            </button>
          )}
          <button
            onClick={() => {
              setPenPoints([]);
              setTool('move');
            }}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Cancel
          </button>
        </div>
      )}

      {editingNode && editingNode.text && editingPos && (
        <textarea
          autoFocus
          value={editingNode.text.content}
          onChange={(e) =>
            updateNode(editingNode.id, { text: { ...editingNode.text!, content: e.target.value } })
          }
          onBlur={() => {
            setEditingTextId(null);
            pushHistory();
          }}
          style={{
            position: 'absolute',
            left: editingPos.x * viewport.zoom + viewport.x,
            top: editingPos.y * viewport.zoom + viewport.y,
            width: Math.max(120, editingPos.width * viewport.zoom + 12),
            height: Math.max(36, editingPos.height * viewport.zoom + 12),
            fontSize: editingNode.text.fontSize * viewport.zoom,
            fontWeight: editingNode.text.fontWeight,
            fontFamily: editingNode.text.fontFamily,
            lineHeight: `${editingNode.text.lineHeight * viewport.zoom}px`,
            color: editingNode.fills[0]?.color || '#1E1E1E',
            textAlign: editingNode.text.textAlign,
            background: 'rgba(13,153,255,0.06)',
            border: '1.5px solid #0D99FF',
            outline: 'none',
            resize: 'none',
            padding: 0,
            margin: 0,
            overflow: 'hidden',
          }}
        />
      )}

      {activeComment && commentPos && (
        <div
          className="figma-popover fixed w-64 p-3 z-40 border border-[var(--border-panel)]"
          style={{
            left: Math.min(window.innerWidth - 560, commentPos.x * viewport.zoom + viewport.x + 36),
            top: Math.max(40, commentPos.y * viewport.zoom + viewport.y),
          }}
        >
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
            <span className="font-semibold text-[11px]">{activeComment.commentAuthor || 'You'}</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => toggleResolveComment(activeComment.id)}
                className="p-1 rounded hover:bg-[var(--bg-surface-hover)] text-[#14AE5C]"
                title={activeComment.commentResolved ? 'Reopen' : 'Resolve'}
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  select([activeComment.id]);
                  deleteSelected();
                }}
                className="p-1 rounded hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)]"
                title="Delete comment"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setActiveCommentId(null)}
                className="p-1 rounded hover:bg-[var(--bg-surface-hover)] text-[var(--text-secondary)]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <p className="text-[11px] py-2 leading-relaxed">{activeComment.commentText}</p>
          {activeComment.commentReplies?.map((rep) => (
            <div
              key={rep.id}
              className="mt-1.5 pt-1.5 border-t border-[var(--border-subtle)] text-[10.5px]"
            >
              <span className="font-semibold">{rep.author}: </span>
              <span>{rep.text}</span>
            </div>
          ))}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!replyText.trim()) return;
              addCommentReply(activeComment.id, replyText);
              setReplyText('');
            }}
            className="flex items-center gap-1.5 pt-2 mt-1 border-t border-[var(--border-subtle)]"
          >
            <input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Reply..."
              className="figma-input flex-1 px-2"
            />
            <button
              type="submit"
              className="p-1.5 rounded bg-[#0D99FF] text-white hover:bg-[#0B8CE9]"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
