import { SceneNode } from '../types/scene';

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function getAbsolutePosition(
  node: SceneNode,
  nodes: Record<string, SceneNode>
): { x: number; y: number } {
  let x = node.x;
  let y = node.y;
  let currentParentId = node.parentId;
  while (currentParentId && nodes[currentParentId]) {
    const parent = nodes[currentParentId];
    x += parent.x;
    y += parent.y;
    currentParentId = parent.parentId;
  }
  return { x, y };
}

export function getAbsoluteBounds(
  node: SceneNode,
  nodes: Record<string, SceneNode>
): Bounds {
  const pos = getAbsolutePosition(node, nodes);
  return { x: pos.x, y: pos.y, width: node.width, height: node.height };
}

export function getSelectionBounds(
  ids: string[],
  nodes: Record<string, SceneNode>
): Bounds | null {
  if (ids.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let found = false;

  for (const id of ids) {
    const node = nodes[id];
    if (!node || !node.visible) continue;
    const b = getAbsoluteBounds(node, nodes);
    minX = Math.min(minX, b.x);
    minY = Math.min(minY, b.y);
    maxX = Math.max(maxX, b.x + b.width);
    maxY = Math.max(maxY, b.y + b.height);
    found = true;
  }

  if (!found) return null;
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

export function pointInBounds(px: number, py: number, b: Bounds): boolean {
  return px >= b.x && px <= b.x + b.width && py >= b.y && py <= b.y + b.height;
}

export function boundsIntersect(a: Bounds, b: Bounds): boolean {
  return (
    a.x <= b.x + b.width &&
    a.x + a.width >= b.x &&
    a.y <= b.y + b.height &&
    a.y + a.height >= b.y
  );
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return hex;
}

export function uid(prefix = 'n'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function round(val: number, decimals = 0): number {
  const p = Math.pow(10, decimals);
  return Math.round(val * p) / p;
}
