import { create } from 'zustand';
import {
  AutoLayoutConfig,
  BooleanOpType,
  ColorVariable,
  ContextMenuState,
  LeftTab,
  ModeType,
  NodeType,
  Page,
  RightTab,
  SceneNode,
  SnapGuide,
  ThemeMode,
  ToolType,
  Viewport,
} from '../types/scene';
import { getSelectionBounds, uid } from '../utils/geometry';

const STORAGE_KEY = 'figma_ui3_clone_v2';

interface HistorySnapshot {
  pages: Page[];
  nodes: Record<string, SceneNode>;
  selectedIds: string[];
  activePageId: string;
}

const DEFAULT_VARIABLES: ColorVariable[] = [
  { id: 'var_brand', name: 'brand/primary', light: '#0D99FF', dark: '#0C8CE9' },
  { id: 'var_purple', name: 'accent/component', light: '#9747FF', dark: '#A855F7' },
  { id: 'var_green', name: 'accent/dev', light: '#14AE5C', dark: '#22C55E' },
  { id: 'var_surface', name: 'surface/card', light: '#FFFFFF', dark: '#2C2C2C' },
  { id: 'var_text', name: 'text/primary', light: '#111827', dark: '#F9FAFB' },
];

function createInitialData(): {
  pages: Page[];
  nodes: Record<string, SceneNode>;
  activePageId: string;
} {
  const nodes: Record<string, SceneNode> = {
    frame_mobile: {
      id: 'frame_mobile',
      parentId: null,
      type: 'frame',
      name: 'iPhone 16 — Home',
      x: 80,
      y: 60,
      width: 390,
      height: 844,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      clipContent: true,
      cornerRadius: 44,
      fills: [{ id: 'f_m1', type: 'solid', color: '#FFFFFF', opacity: 1, visible: true }],
      strokes: [{ id: 's_m1', color: '#E5E7EB', width: 1, opacity: 1, visible: true, position: 'outside' }],
      effects: [
        {
          id: 'e_m1',
          type: 'drop-shadow',
          x: 0,
          y: 20,
          blur: 50,
          spread: -10,
          color: '#000000',
          opacity: 0.14,
          visible: true,
        },
      ],
      childrenIds: [
        'm_hero',
        'm_badge',
        'm_title',
        'm_sub',
        'm_card1',
        'm_card2',
        'm_btn',
        'm_btn_label',
        'm_pill',
      ],
    },
    m_pill: {
      id: 'm_pill',
      parentId: 'frame_mobile',
      type: 'rectangle',
      name: 'Dynamic Island',
      x: 132,
      y: 14,
      width: 126,
      height: 36,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 18,
      fills: [{ id: 'f_p', type: 'solid', color: '#111827', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
    },
    m_hero: {
      id: 'm_hero',
      parentId: 'frame_mobile',
      type: 'rectangle',
      name: 'Hero Banner',
      x: 24,
      y: 80,
      width: 342,
      height: 220,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 24,
      fills: [
        {
          id: 'f_h',
          type: 'linear',
          color: '#0D99FF',
          secondaryColor: '#9747FF',
          angle: 135,
          opacity: 1,
          visible: true,
        },
      ],
      strokes: [],
      effects: [
        {
          id: 'e_h',
          type: 'drop-shadow',
          x: 0,
          y: 12,
          blur: 28,
          spread: 0,
          color: '#0D99FF',
          opacity: 0.25,
          visible: true,
        },
      ],
    },
    m_badge: {
      id: 'm_badge',
      parentId: 'frame_mobile',
      type: 'ellipse',
      name: 'Accent Orb',
      x: 256,
      y: 112,
      width: 82,
      height: 82,
      rotation: 0,
      opacity: 0.25,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [{ id: 'f_b', type: 'solid', color: '#FFFFFF', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
    },
    m_title: {
      id: 'm_title',
      parentId: 'frame_mobile',
      type: 'text',
      name: 'Heading',
      x: 24,
      y: 332,
      width: 320,
      height: 36,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [{ id: 'f_t1', type: 'solid', color: '#111827', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
      text: {
        content: 'Design faster together',
        fontSize: 28,
        fontWeight: 700,
        fontFamily: 'Inter',
        lineHeight: 34,
        letterSpacing: -0.6,
        textAlign: 'left',
      },
    },
    m_sub: {
      id: 'm_sub',
      parentId: 'frame_mobile',
      type: 'text',
      name: 'Subtitle',
      x: 24,
      y: 378,
      width: 330,
      height: 44,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [{ id: 'f_t2', type: 'solid', color: '#6B7280', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
      text: {
        content: 'Explore Auto Layout, vector pen, variables, and real-time canvas editing.',
        fontSize: 15,
        fontWeight: 400,
        fontFamily: 'Inter',
        lineHeight: 22,
        letterSpacing: 0,
        textAlign: 'left',
      },
    },
    m_card1: {
      id: 'm_card1',
      parentId: 'frame_mobile',
      type: 'rectangle',
      name: 'Feature Card 1',
      x: 24,
      y: 454,
      width: 162,
      height: 150,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 18,
      fills: [{ id: 'f_c1', type: 'solid', color: '#F3F4F6', opacity: 1, visible: true }],
      strokes: [{ id: 's_c1', color: '#E5E7EB', width: 1, opacity: 1, visible: true, position: 'inside' }],
      effects: [],
    },
    m_card2: {
      id: 'm_card2',
      parentId: 'frame_mobile',
      type: 'rectangle',
      name: 'Feature Card 2',
      x: 204,
      y: 454,
      width: 162,
      height: 150,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 18,
      fills: [{ id: 'f_c2', type: 'solid', color: '#EEF2FF', opacity: 1, visible: true }],
      strokes: [{ id: 's_c2', color: '#C7D2FE', width: 1, opacity: 1, visible: true, position: 'inside' }],
      effects: [],
    },
    m_btn: {
      id: 'm_btn',
      parentId: 'frame_mobile',
      type: 'component',
      name: 'Button / Primary',
      x: 24,
      y: 740,
      width: 342,
      height: 54,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 14,
      fills: [{ id: 'f_btn', type: 'solid', color: '#0D99FF', opacity: 1, visible: true }],
      strokes: [],
      effects: [
        {
          id: 'e_btn',
          type: 'drop-shadow',
          x: 0,
          y: 8,
          blur: 18,
          spread: 0,
          color: '#0D99FF',
          opacity: 0.3,
          visible: true,
        },
      ],
      prototype: {
        targetId: 'frame_card',
        trigger: 'on-click',
        transition: 'smart-animate',
      },
    },
    m_btn_label: {
      id: 'm_btn_label',
      parentId: 'frame_mobile',
      type: 'text',
      name: 'Button Label',
      x: 135,
      y: 757,
      width: 120,
      height: 20,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [{ id: 'f_bl', type: 'solid', color: '#FFFFFF', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
      text: {
        content: 'Get Started',
        fontSize: 16,
        fontWeight: 600,
        fontFamily: 'Inter',
        lineHeight: 20,
        letterSpacing: -0.2,
        textAlign: 'center',
      },
    },

    frame_card: {
      id: 'frame_card',
      parentId: null,
      type: 'frame',
      name: 'Desktop — Overview Card',
      x: 560,
      y: 120,
      width: 560,
      height: 360,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      clipContent: true,
      cornerRadius: 20,
      readyForDev: true,
      fills: [{ id: 'f_dk', type: 'solid', color: '#FFFFFF', opacity: 1, visible: true }],
      strokes: [{ id: 's_dk', color: '#E6E6E6', width: 1, opacity: 1, visible: true, position: 'outside' }],
      effects: [
        {
          id: 'e_dk',
          type: 'drop-shadow',
          x: 0,
          y: 16,
          blur: 40,
          spread: -8,
          color: '#000000',
          opacity: 0.1,
          visible: true,
        },
      ],
      childrenIds: ['d_dot1', 'd_dot2', 'd_dot3', 'd_title', 'd_sub', 'd_bar1', 'd_bar2', 'd_bar3', 'd_orb'],
    },
    d_dot1: {
      id: 'd_dot1',
      parentId: 'frame_card',
      type: 'ellipse',
      name: 'Dot Red',
      x: 24,
      y: 22,
      width: 12,
      height: 12,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [{ id: 'f_r', type: 'solid', color: '#FF5F57', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
    },
    d_dot2: {
      id: 'd_dot2',
      parentId: 'frame_card',
      type: 'ellipse',
      name: 'Dot Yellow',
      x: 44,
      y: 22,
      width: 12,
      height: 12,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [{ id: 'f_y', type: 'solid', color: '#FEBC2E', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
    },
    d_dot3: {
      id: 'd_dot3',
      parentId: 'frame_card',
      type: 'ellipse',
      name: 'Dot Green',
      x: 64,
      y: 22,
      width: 12,
      height: 12,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [{ id: 'f_g', type: 'solid', color: '#28C840', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
    },
    d_title: {
      id: 'd_title',
      parentId: 'frame_card',
      type: 'text',
      name: 'Card Title',
      x: 32,
      y: 72,
      width: 340,
      height: 36,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [{ id: 'f_dt', type: 'solid', color: '#1E1E1E', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
      text: {
        content: 'DraftLoom Workspace',
        fontSize: 26,
        fontWeight: 700,
        fontFamily: 'Inter',
        lineHeight: 32,
        letterSpacing: -0.5,
        textAlign: 'left',
      },
    },
    d_sub: {
      id: 'd_sub',
      parentId: 'frame_card',
      type: 'text',
      name: 'Card Description',
      x: 32,
      y: 112,
      width: 360,
      height: 22,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [{ id: 'f_ds', type: 'solid', color: '#6E6E6E', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
      text: {
        content: 'Press Ctrl+K for Quick Actions or Shift+A for Auto Layout.',
        fontSize: 13,
        fontWeight: 400,
        fontFamily: 'Inter',
        lineHeight: 19,
        letterSpacing: 0,
        textAlign: 'left',
      },
    },
    d_bar1: {
      id: 'd_bar1',
      parentId: 'frame_card',
      type: 'rectangle',
      name: 'Metric Bar 1',
      x: 32,
      y: 230,
      width: 72,
      height: 92,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 10,
      fills: [{ id: 'f_b1', type: 'solid', color: '#0D99FF', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
    },
    d_bar2: {
      id: 'd_bar2',
      parentId: 'frame_card',
      type: 'rectangle',
      name: 'Metric Bar 2',
      x: 120,
      y: 184,
      width: 72,
      height: 138,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 10,
      fills: [{ id: 'f_b2', type: 'solid', color: '#9747FF', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
    },
    d_bar3: {
      id: 'd_bar3',
      parentId: 'frame_card',
      type: 'rectangle',
      name: 'Metric Bar 3',
      x: 208,
      y: 208,
      width: 72,
      height: 114,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 10,
      fills: [{ id: 'f_b3', type: 'solid', color: '#14AE5C', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
    },
    d_orb: {
      id: 'd_orb',
      parentId: 'frame_card',
      type: 'ellipse',
      name: 'Gradient Sphere',
      x: 360,
      y: 148,
      width: 160,
      height: 160,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [
        {
          id: 'f_orb',
          type: 'linear',
          color: '#14AE5C',
          secondaryColor: '#0D99FF',
          angle: 135,
          opacity: 1,
          visible: true,
        },
      ],
      strokes: [],
      effects: [
        {
          id: 'e_orb',
          type: 'drop-shadow',
          x: 0,
          y: 14,
          blur: 32,
          spread: 0,
          color: '#0D99FF',
          opacity: 0.28,
          visible: true,
        },
      ],
    },
    comment_1: {
      id: 'comment_1',
      parentId: null,
      type: 'comment',
      name: 'Comment #1',
      x: 492,
      y: 56,
      width: 28,
      height: 28,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 14,
      fills: [{ id: 'f_cm', type: 'solid', color: '#0D99FF', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
      commentAuthor: 'You',
      commentText: 'Click any comment pin to read or reply! Try Ctrl+K for Quick Actions.',
      commentResolved: false,
      commentReplies: [],
    },
  };

  const pages: Page[] = [
    {
      id: 'page_1',
      name: 'Page 1 — Design Showcase',
      backgroundColor: '#F5F5F5',
      rootIds: ['frame_mobile', 'frame_card', 'comment_1'],
    },
    {
      id: 'page_2',
      name: 'Components',
      backgroundColor: '#F5F5F5',
      rootIds: [],
    },
  ];

  return { pages, nodes, activePageId: 'page_1' };
}

function loadSavedState(): Partial<{
  fileName: string;
  theme: ThemeMode;
  pages: Page[];
  nodes: Record<string, SceneNode>;
  activePageId: string;
  variables: ColorVariable[];
}> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.pages) && parsed.nodes) return parsed;
  } catch {
    // ignore corrupted storage
  }
  return null;
}

function saveState(state: {
  fileName: string;
  theme: ThemeMode;
  pages: Page[];
  nodes: Record<string, SceneNode>;
  activePageId: string;
  variables: ColorVariable[];
}) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        fileName: state.fileName,
        theme: state.theme,
        pages: state.pages,
        nodes: state.nodes,
        activePageId: state.activePageId,
        variables: state.variables,
      })
    );
  } catch {
    // ignore quota errors
  }
}

function applyAutoLayoutToParent(
  parentId: string,
  nodes: Record<string, SceneNode>
): Record<string, SceneNode> {
  const parent = nodes[parentId];
  if (!parent || !parent.autoLayout?.enabled || !parent.childrenIds?.length) return nodes;
  const al = parent.autoLayout;
  const next = { ...nodes };
  const children = parent.childrenIds
    .map((cid) => next[cid])
    .filter((c): c is SceneNode => Boolean(c && c.visible));

  if (children.length === 0) return next;

  const availW = parent.width - al.paddingLeft - al.paddingRight;
  const availH = parent.height - al.paddingTop - al.paddingBottom;

  if (al.direction === 'horizontal') {
    const totalW =
      children.reduce((acc, c) => acc + c.width, 0) + al.gap * (children.length - 1);
    let cursorX = al.paddingLeft;
    if (al.justify === 'center') cursorX = al.paddingLeft + (availW - totalW) / 2;
    else if (al.justify === 'end') cursorX = parent.width - al.paddingRight - totalW;
    const extraGap =
      al.justify === 'space-between' && children.length > 1
        ? (availW - children.reduce((acc, c) => acc + c.width, 0)) / (children.length - 1)
        : al.gap;

    for (const c of children) {
      let cy = al.paddingTop;
      if (al.align === 'center') cy = al.paddingTop + (availH - c.height) / 2;
      else if (al.align === 'end') cy = parent.height - al.paddingBottom - c.height;
      next[c.id] = { ...c, x: Math.round(cursorX), y: Math.round(cy) };
      cursorX += c.width + Math.max(0, extraGap);
    }
  } else if (al.direction === 'vertical') {
    const totalH =
      children.reduce((acc, c) => acc + c.height, 0) + al.gap * (children.length - 1);
    let cursorY = al.paddingTop;
    if (al.justify === 'center') cursorY = al.paddingTop + (availH - totalH) / 2;
    else if (al.justify === 'end') cursorY = parent.height - al.paddingBottom - totalH;
    const extraGap =
      al.justify === 'space-between' && children.length > 1
        ? (availH - children.reduce((acc, c) => acc + c.height, 0)) / (children.length - 1)
        : al.gap;

    for (const c of children) {
      let cx = al.paddingLeft;
      if (al.align === 'center') cx = al.paddingLeft + (availW - c.width) / 2;
      else if (al.align === 'end') cx = parent.width - al.paddingRight - c.width;
      next[c.id] = { ...c, x: Math.round(cx), y: Math.round(cursorY) };
      cursorY += c.height + Math.max(0, extraGap);
    }
  } else if (al.direction === 'grid') {
    const cols = Math.max(1, al.columns || 2);
    const cellW = (availW - al.gap * (cols - 1)) / cols;
    let maxRowH = 0;
    let cursorY = al.paddingTop;
    children.forEach((c, idx) => {
      const col = idx % cols;
      if (idx > 0 && col === 0) {
        cursorY += maxRowH + al.gap;
        maxRowH = 0;
      }
      const cx = al.paddingLeft + col * (cellW + al.gap);
      next[c.id] = {
        ...c,
        x: Math.round(cx),
        y: Math.round(cursorY),
        width: Math.max(12, Math.round(cellW)),
      };
      maxRowH = Math.max(maxRowH, c.height);
    });
  } else {
    // Wrap
    let cx = al.paddingLeft;
    let cy = al.paddingTop;
    let rowMaxH = 0;
    for (const c of children) {
      if (cx > al.paddingLeft && cx + c.width > parent.width - al.paddingRight) {
        cx = al.paddingLeft;
        cy += rowMaxH + al.gap;
        rowMaxH = 0;
      }
      next[c.id] = { ...c, x: Math.round(cx), y: Math.round(cy) };
      cx += c.width + al.gap;
      rowMaxH = Math.max(rowMaxH, c.height);
    }
  }

  return next;
}

interface EditorState {
  fileName: string;
  theme: ThemeMode;
  mode: ModeType;
  leftTab: LeftTab;
  rightTab: RightTab;
  showUI: boolean;
  showLeftPanel: boolean;
  showRightPanel: boolean;
  showRulers: boolean;
  showPixelGrid: boolean;
  activeTool: ToolType;
  viewport: Viewport;
  pages: Page[];
  activePageId: string;
  nodes: Record<string, SceneNode>;
  variables: ColorVariable[];
  selectedIds: string[];
  hoveredId: string | null;
  editingTextId: string | null;
  activeCommentId: string | null;
  snapGuides: SnapGuide[];
  history: HistorySnapshot[];
  historyIndex: number;
  clipboard: SceneNode[];
  contextMenu: ContextMenuState | null;
  commandPaletteOpen: boolean;
  variablesModalOpen: boolean;
  shortcutsModalOpen: boolean;

  setFileName: (name: string) => void;
  toggleTheme: () => void;
  setMode: (mode: ModeType) => void;
  setLeftTab: (tab: LeftTab) => void;
  setRightTab: (tab: RightTab) => void;
  toggleUI: () => void;
  toggleLeftPanel: () => void;
  toggleRightPanel: () => void;
  toggleRulers: () => void;
  togglePixelGrid: () => void;
  setTool: (tool: ToolType) => void;
  setViewport: (vp: Partial<Viewport>) => void;
  fitToScreen: () => void;
  fitToSelection: () => void;
  setHoveredId: (id: string | null) => void;
  setEditingTextId: (id: string | null) => void;
  setActiveCommentId: (id: string | null) => void;
  setSnapGuides: (guides: SnapGuide[]) => void;
  setContextMenu: (cm: ContextMenuState | null) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setVariablesModalOpen: (open: boolean) => void;
  setShortcutsModalOpen: (open: boolean) => void;

  select: (ids: string[]) => void;
  addToSelection: (id: string) => void;
  clearSelection: () => void;

  addPage: () => void;
  renamePage: (id: string, name: string) => void;
  duplicatePage: (id: string) => void;
  deletePage: (id: string) => void;
  setActivePage: (pageId: string) => void;
  updatePageBackground: (color: string) => void;

  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  createNode: (
    type: NodeType,
    x: number,
    y: number,
    width: number,
    height: number,
    parentId?: string | null,
    extra?: Partial<SceneNode>
  ) => string;
  updateNode: (id: string, patch: Partial<SceneNode>, recordHistory?: boolean) => void;
  updateNodesBulk: (updates: Array<{ id: string; patch: Partial<SceneNode> }>) => void;
  toggleAutoLayout: (id: string) => void;
  updateAutoLayout: (id: string, patch: Partial<AutoLayoutConfig>) => void;
  createBooleanOp: (op: BooleanOpType) => void;
  toggleReadyForDev: (id: string) => void;
  groupSelected: () => void;
  ungroupSelected: () => void;
  frameSelection: () => void;
  createComponentFromSelected: () => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;
  copySelected: () => void;
  pasteClipboard: () => void;
  toggleVisibility: (id: string) => void;
  toggleLock: (id: string) => void;
  renameNode: (id: string, name: string) => void;
  reorderLayer: (dragId: string, targetId: string) => void;
  bringForward: () => void;
  sendBackward: () => void;
  alignSelected: (alignment: 'left' | 'center-x' | 'right' | 'top' | 'center-y' | 'bottom') => void;

  addVariable: (v: Omit<ColorVariable, 'id'>) => void;
  updateVariable: (id: string, patch: Partial<ColorVariable>) => void;
  deleteVariable: (id: string) => void;
  applyVariableToFill: (nodeId: string, fillIndex: number, varId: string) => void;

  addCommentReply: (nodeId: string, text: string) => void;
  toggleResolveComment: (nodeId: string) => void;

  loadDocument: (doc: {
    name: string;
    pages: Page[];
    nodes: Record<string, SceneNode>;
    activePageId: string;
    variables: ColorVariable[];
  }) => void;
  resetDocument: () => void;
}

const saved = loadSavedState();
const init = saved
  ? {
      pages: saved.pages!,
      nodes: saved.nodes!,
      activePageId: saved.activePageId || saved.pages![0].id,
      fileName: saved.fileName || 'Untitled — UI3 Exploration',
      theme: saved.theme || ('light' as ThemeMode),
      variables: saved.variables || DEFAULT_VARIABLES,
    }
  : {
      ...createInitialData(),
      fileName: 'Untitled — UI3 Exploration',
      theme: 'light' as ThemeMode,
      variables: DEFAULT_VARIABLES,
    };

function cloneSnapshot(s: {
  pages: Page[];
  nodes: Record<string, SceneNode>;
  selectedIds: string[];
  activePageId: string;
}): HistorySnapshot {
  return JSON.parse(JSON.stringify(s));
}

export const useEditorStore = create<EditorState>((set, get) => ({
  fileName: init.fileName,
  theme: init.theme,
  mode: 'design',
  leftTab: 'layers',
  rightTab: 'design',
  showUI: true,
  showLeftPanel: true,
  showRightPanel: true,
  showRulers: true,
  showPixelGrid: false,
  activeTool: 'move',
  viewport: { x: 255, y: 40, zoom: 0.62 },
  pages: init.pages,
  activePageId: init.activePageId,
  nodes: init.nodes,
  variables: init.variables,
  selectedIds: ['frame_card'],
  hoveredId: null,
  editingTextId: null,
  activeCommentId: null,
  snapGuides: [],
  history: [
    cloneSnapshot({
      pages: init.pages,
      nodes: init.nodes,
      selectedIds: ['frame_card'],
      activePageId: init.activePageId,
    }),
  ],
  historyIndex: 0,
  clipboard: [],
  contextMenu: null,
  commandPaletteOpen: false,
  variablesModalOpen: false,
  shortcutsModalOpen: false,

  setFileName: (fileName) => {
    set({ fileName });
    saveState(get());
  },
  toggleTheme: () => {
    set((state) => {
      const next: ThemeMode = state.theme === 'light' ? 'dark' : 'light';
      const bg = next === 'dark' ? '#1E1E1E' : '#F5F5F5';
      const nextNodes = { ...state.nodes };
      // Sync nodes bound to variables
      for (const n of Object.values(nextNodes)) {
        let changed = false;
        const fills = n.fills.map((f) => {
          if (!f.variableId) return f;
          const v = state.variables.find((vr) => vr.id === f.variableId);
          if (!v) return f;
          changed = true;
          return { ...f, color: next === 'dark' ? v.dark : v.light };
        });
        if (changed) nextNodes[n.id] = { ...n, fills };
      }
      return {
        theme: next,
        nodes: nextNodes,
        pages: state.pages.map((p) =>
          p.backgroundColor === '#F5F5F5' || p.backgroundColor === '#1E1E1E'
            ? { ...p, backgroundColor: bg }
            : p
        ),
      };
    });
    saveState(get());
  },
  setMode: (mode) => set({ mode }),
  setLeftTab: (leftTab) => set({ leftTab }),
  setRightTab: (rightTab) => set({ rightTab }),
  toggleUI: () => set((s) => ({ showUI: !s.showUI })),
  toggleLeftPanel: () => set((s) => ({ showLeftPanel: !s.showLeftPanel })),
  toggleRightPanel: () => set((s) => ({ showRightPanel: !s.showRightPanel })),
  toggleRulers: () => set((s) => ({ showRulers: !s.showRulers })),
  togglePixelGrid: () => set((s) => ({ showPixelGrid: !s.showPixelGrid })),
  setTool: (activeTool) => set({ activeTool }),
  setViewport: (vp) => set((s) => ({ viewport: { ...s.viewport, ...vp } })),

  fitToScreen: () => {
    const s = get();
    const page = s.pages.find((p) => p.id === s.activePageId) || s.pages[0];
    const bounds = getSelectionBounds(page.rootIds, s.nodes);
    if (!bounds) {
      set({ viewport: { x: 300, y: 80, zoom: 1 } });
      return;
    }
    const leftPad = s.showUI && s.showLeftPanel ? 276 : 40;
    const rightPad = s.showUI && s.showRightPanel ? 288 : 40;
    const topPad = 48;
    const bottomPad = s.showUI ? 80 : 40;
    const availW = Math.max(200, window.innerWidth - leftPad - rightPad);
    const availH = Math.max(200, window.innerHeight - topPad - bottomPad);
    const zoom = Math.min(1.5, Math.max(0.15, Math.min(availW / bounds.width, availH / bounds.height) * 0.92));
    const cx = leftPad + availW / 2;
    const cy = topPad + availH / 2;
    set({
      viewport: {
        zoom,
        x: cx - (bounds.x + bounds.width / 2) * zoom,
        y: cy - (bounds.y + bounds.height / 2) * zoom,
      },
    });
  },

  fitToSelection: () => {
    const s = get();
    const bounds = getSelectionBounds(s.selectedIds, s.nodes);
    if (!bounds) {
      s.fitToScreen();
      return;
    }
    const leftPad = s.showUI && s.showLeftPanel ? 276 : 40;
    const rightPad = s.showUI && s.showRightPanel ? 288 : 40;
    const availW = Math.max(200, window.innerWidth - leftPad - rightPad);
    const availH = Math.max(200, window.innerHeight - 120);
    const zoom = Math.min(2, Math.max(0.2, Math.min(availW / bounds.width, availH / bounds.height) * 0.8));
    set({
      viewport: {
        zoom,
        x: leftPad + availW / 2 - (bounds.x + bounds.width / 2) * zoom,
        y: 60 + availH / 2 - (bounds.y + bounds.height / 2) * zoom,
      },
    });
  },

  setHoveredId: (hoveredId) => set({ hoveredId }),
  setEditingTextId: (editingTextId) => set({ editingTextId }),
  setActiveCommentId: (activeCommentId) => set({ activeCommentId }),
  setSnapGuides: (snapGuides) => set({ snapGuides }),
  setContextMenu: (contextMenu) => set({ contextMenu }),
  setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
  setVariablesModalOpen: (variablesModalOpen) => set({ variablesModalOpen }),
  setShortcutsModalOpen: (shortcutsModalOpen) => set({ shortcutsModalOpen }),

  select: (ids) => set({ selectedIds: ids }),
  addToSelection: (id) =>
    set((s) => ({
      selectedIds: s.selectedIds.includes(id)
        ? s.selectedIds.filter((i) => i !== id)
        : [...s.selectedIds, id],
    })),
  clearSelection: () => set({ selectedIds: [], editingTextId: null, activeCommentId: null }),

  addPage: () => {
    const id = uid('page');
    set((s) => ({
      pages: [
        ...s.pages,
        {
          id,
          name: `Page ${s.pages.length + 1}`,
          backgroundColor: s.theme === 'dark' ? '#1E1E1E' : '#F5F5F5',
          rootIds: [],
        },
      ],
      activePageId: id,
      selectedIds: [],
    }));
    get().pushHistory();
  },
  renamePage: (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    set((s) => ({ pages: s.pages.map((p) => (p.id === id ? { ...p, name: trimmed } : p)) }));
    saveState(get());
  },
  duplicatePage: (id) => {
    const s = get();
    const orig = s.pages.find((p) => p.id === id);
    if (!orig) return;
    const newPageId = uid('page');
    set({
      pages: [
        ...s.pages,
        { ...orig, id: newPageId, name: `${orig.name} Copy`, rootIds: [] },
      ],
      activePageId: newPageId,
      selectedIds: [],
    });
    saveState(get());
  },
  deletePage: (id) => {
    const s = get();
    if (s.pages.length <= 1) return;
    const remaining = s.pages.filter((p) => p.id !== id);
    set({
      pages: remaining,
      activePageId: s.activePageId === id ? remaining[0].id : s.activePageId,
      selectedIds: [],
    });
    saveState(get());
  },
  setActivePage: (activePageId) => set({ activePageId, selectedIds: [], editingTextId: null }),
  updatePageBackground: (color) => {
    set((s) => ({
      pages: s.pages.map((p) => (p.id === s.activePageId ? { ...p, backgroundColor: color } : p)),
    }));
    saveState(get());
  },

  pushHistory: () => {
    const s = get();
    const snap = cloneSnapshot({
      pages: s.pages,
      nodes: s.nodes,
      selectedIds: s.selectedIds,
      activePageId: s.activePageId,
    });
    const nextHistory = s.history.slice(0, s.historyIndex + 1);
    nextHistory.push(snap);
    if (nextHistory.length > 40) nextHistory.shift();
    set({ history: nextHistory, historyIndex: nextHistory.length - 1 });
    saveState(get());
  },

  undo: () => {
    const s = get();
    if (s.historyIndex <= 0) return;
    const prevIndex = s.historyIndex - 1;
    const snap = cloneSnapshot(s.history[prevIndex]);
    set({
      pages: snap.pages,
      nodes: snap.nodes,
      selectedIds: snap.selectedIds,
      activePageId: snap.activePageId,
      historyIndex: prevIndex,
      editingTextId: null,
    });
    saveState(get());
  },

  redo: () => {
    const s = get();
    if (s.historyIndex >= s.history.length - 1) return;
    const nextIndex = s.historyIndex + 1;
    const snap = cloneSnapshot(s.history[nextIndex]);
    set({
      pages: snap.pages,
      nodes: snap.nodes,
      selectedIds: snap.selectedIds,
      activePageId: snap.activePageId,
      historyIndex: nextIndex,
      editingTextId: null,
    });
    saveState(get());
  },

  createNode: (type, x, y, width, height, parentId = null, extra = {}) => {
    const id = uid(type);
    const defaultFill =
      type === 'frame'
        ? '#FFFFFF'
        : type === 'section'
        ? '#E6E6E6'
        : type === 'component'
        ? '#9747FF'
        : type === 'text'
        ? get().theme === 'dark'
          ? '#FFFFFF'
          : '#1E1E1E'
        : type === 'comment'
        ? '#0D99FF'
        : '#D9D9D9';

    const labelMap: Record<NodeType, string> = {
      frame: 'Frame',
      section: 'Section',
      group: 'Group',
      rectangle: 'Rectangle',
      ellipse: 'Ellipse',
      line: 'Line',
      arrow: 'Arrow',
      polygon: 'Polygon',
      star: 'Star',
      vector: 'Vector',
      text: 'Text',
      image: 'Image',
      component: 'Component',
      comment: 'Comment',
    };

    const node: SceneNode = {
      id,
      parentId,
      type,
      name: labelMap[type],
      x,
      y,
      width: Math.max(type === 'line' || type === 'arrow' ? 1 : 4, width),
      height: Math.max(type === 'line' || type === 'arrow' ? 1 : 4, height),
      rotation: 0,
      opacity: 1,
      blendMode: 'source-over',
      visible: true,
      locked: false,
      clipContent: type === 'frame',
      cornerRadius: type === 'comment' ? 14 : 0,
      fills:
        type === 'line' || type === 'arrow' || type === 'group' || type === 'vector' || type === 'image'
          ? []
          : [{ id: uid('f'), type: 'solid', color: defaultFill, opacity: 1, visible: true }],
      strokes:
        type === 'line' || type === 'arrow' || type === 'vector'
          ? [
              {
                id: uid('s'),
                color: get().theme === 'dark' ? '#FFFFFF' : '#1E1E1E',
                width: 2,
                opacity: 1,
                visible: true,
                position: 'center',
              },
            ]
          : type === 'section'
          ? [{ id: uid('s'), color: '#C7C7C7', width: 1, opacity: 1, visible: true, position: 'inside' }]
          : [],
      effects: [],
      ...(type === 'frame' || type === 'section' || type === 'group' ? { childrenIds: [] } : {}),
      ...(type === 'text'
        ? {
            text: {
              content: 'Type something',
              fontSize: 18,
              fontWeight: 500,
              fontFamily: 'Inter',
              lineHeight: 24,
              letterSpacing: 0,
              textAlign: 'left',
            },
          }
        : {}),
      ...(type === 'comment'
        ? { commentAuthor: 'You', commentText: 'New design note', commentResolved: false, commentReplies: [] }
        : {}),
      ...extra,
    };

    set((s) => {
      let nextNodes: Record<string, SceneNode> = { ...s.nodes, [id]: node };
      let nextPages = s.pages;
      if (parentId && nextNodes[parentId]) {
        const parent = nextNodes[parentId];
        nextNodes[parentId] = {
          ...parent,
          childrenIds: [...(parent.childrenIds || []), id],
        };
        nextNodes = applyAutoLayoutToParent(parentId, nextNodes);
      } else {
        nextPages = s.pages.map((p) =>
          p.id === s.activePageId ? { ...p, rootIds: [...p.rootIds, id] } : p
        );
      }
      return { nodes: nextNodes, pages: nextPages, selectedIds: [id] };
    });
    get().pushHistory();
    return id;
  },

  updateNode: (id, patch, recordHistory = false) => {
    set((s) => {
      const existing = s.nodes[id];
      if (!existing) return s;
      let nextNodes: Record<string, SceneNode> = {
        ...s.nodes,
        [id]: { ...existing, ...patch },
      };
      if (existing.parentId) {
        nextNodes = applyAutoLayoutToParent(existing.parentId, nextNodes);
      }
      if (patch.autoLayout) {
        nextNodes = applyAutoLayoutToParent(id, nextNodes);
      }
      return { nodes: nextNodes };
    });
    if (recordHistory) get().pushHistory();
  },

  updateNodesBulk: (updates) => {
    set((s) => {
      const next = { ...s.nodes };
      for (const u of updates) {
        if (next[u.id]) next[u.id] = { ...next[u.id], ...u.patch };
      }
      return { nodes: next };
    });
  },

  toggleAutoLayout: (id) => {
    set((s) => {
      const n = s.nodes[id];
      if (!n) return s;
      const enabled = !n.autoLayout?.enabled;
      const nextAuto: AutoLayoutConfig = n.autoLayout
        ? { ...n.autoLayout, enabled }
        : {
            enabled: true,
            direction: 'vertical',
            gap: 12,
            paddingTop: 16,
            paddingRight: 16,
            paddingBottom: 16,
            paddingLeft: 16,
            align: 'start',
            justify: 'start',
          };
      let nextNodes: Record<string, SceneNode> = {
        ...s.nodes,
        [id]: { ...n, autoLayout: nextAuto },
      };
      if (enabled) nextNodes = applyAutoLayoutToParent(id, nextNodes);
      return { nodes: nextNodes };
    });
    get().pushHistory();
  },

  updateAutoLayout: (id, patch) => {
    set((s) => {
      const n = s.nodes[id];
      if (!n || !n.autoLayout) return s;
      const nextAuto = { ...n.autoLayout, ...patch };
      let nextNodes: Record<string, SceneNode> = {
        ...s.nodes,
        [id]: { ...n, autoLayout: nextAuto },
      };
      nextNodes = applyAutoLayoutToParent(id, nextNodes);
      return { nodes: nextNodes };
    });
    get().pushHistory();
  },

  createBooleanOp: (op) => {
    const s = get();
    if (s.selectedIds.length < 2) return;
    const targets = s.selectedIds.map((id) => s.nodes[id]).filter(Boolean);
    const parentId = targets[0].parentId;
    if (!targets.every((t) => t.parentId === parentId)) return;

    const minX = Math.min(...targets.map((t) => t.x));
    const minY = Math.min(...targets.map((t) => t.y));
    const maxX = Math.max(...targets.map((t) => t.x + t.width));
    const maxY = Math.max(...targets.map((t) => t.y + t.height));

    const labelMap: Record<BooleanOpType, string> = {
      union: 'Union',
      subtract: 'Subtract',
      intersect: 'Intersect',
      exclude: 'Exclude',
    };

    const gid = uid('bool');
    const boolNode: SceneNode = {
      id: gid,
      parentId,
      type: 'group',
      booleanOp: op,
      name: labelMap[op],
      x: minX,
      y: minY,
      width: Math.max(12, maxX - minX),
      height: Math.max(12, maxY - minY),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [],
      strokes: [],
      effects: [],
      childrenIds: targets.map((t) => t.id),
    };

    const nextNodes = { ...s.nodes, [gid]: boolNode };
    for (const t of targets) {
      nextNodes[t.id] = { ...t, parentId: gid, x: t.x - minX, y: t.y - minY };
    }
    const selSet = new Set(s.selectedIds);
    let nextPages = s.pages;
    if (parentId && nextNodes[parentId]) {
      nextNodes[parentId] = {
        ...nextNodes[parentId],
        childrenIds: [
          ...(nextNodes[parentId].childrenIds || []).filter((id) => !selSet.has(id)),
          gid,
        ],
      };
    } else {
      nextPages = s.pages.map((p) =>
        p.id === s.activePageId
          ? { ...p, rootIds: [...p.rootIds.filter((id) => !selSet.has(id)), gid] }
          : p
      );
    }
    set({ nodes: nextNodes, pages: nextPages, selectedIds: [gid] });
    get().pushHistory();
  },

  toggleReadyForDev: (id) => {
    const n = get().nodes[id];
    if (!n) return;
    get().updateNode(id, { readyForDev: !n.readyForDev }, true);
  },

  groupSelected: () => {
    const s = get();
    if (s.selectedIds.length < 2) return;
    const targets = s.selectedIds.map((id) => s.nodes[id]).filter(Boolean);
    const parentId = targets[0].parentId;
    if (!targets.every((t) => t.parentId === parentId)) return;

    const minX = Math.min(...targets.map((t) => t.x));
    const minY = Math.min(...targets.map((t) => t.y));
    const maxX = Math.max(...targets.map((t) => t.x + t.width));
    const maxY = Math.max(...targets.map((t) => t.y + t.height));

    const gid = uid('group');
    const groupNode: SceneNode = {
      id: gid,
      parentId,
      type: 'group',
      name: 'Group',
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      cornerRadius: 0,
      fills: [],
      strokes: [],
      effects: [],
      childrenIds: targets.map((t) => t.id),
    };

    const nextNodes = { ...s.nodes, [gid]: groupNode };
    for (const t of targets) {
      nextNodes[t.id] = { ...t, parentId: gid, x: t.x - minX, y: t.y - minY };
    }
    const selSet = new Set(s.selectedIds);
    let nextPages = s.pages;
    if (parentId && nextNodes[parentId]) {
      nextNodes[parentId] = {
        ...nextNodes[parentId],
        childrenIds: [
          ...(nextNodes[parentId].childrenIds || []).filter((id) => !selSet.has(id)),
          gid,
        ],
      };
    } else {
      nextPages = s.pages.map((p) =>
        p.id === s.activePageId
          ? { ...p, rootIds: [...p.rootIds.filter((id) => !selSet.has(id)), gid] }
          : p
      );
    }
    set({ nodes: nextNodes, pages: nextPages, selectedIds: [gid] });
    get().pushHistory();
  },

  ungroupSelected: () => {
    const s = get();
    if (s.selectedIds.length !== 1) return;
    const grp = s.nodes[s.selectedIds[0]];
    if (!grp || grp.type !== 'group' || !grp.childrenIds) return;

    const nextNodes = { ...s.nodes };
    const newSel: string[] = [];
    for (const cid of grp.childrenIds) {
      const c = nextNodes[cid];
      if (!c) continue;
      nextNodes[cid] = { ...c, parentId: grp.parentId, x: c.x + grp.x, y: c.y + grp.y };
      newSel.push(cid);
    }
    delete nextNodes[grp.id];
    let nextPages = s.pages;
    if (grp.parentId && nextNodes[grp.parentId]) {
      const p = nextNodes[grp.parentId];
      nextNodes[grp.parentId] = {
        ...p,
        childrenIds: (p.childrenIds || []).flatMap((id) => (id === grp.id ? newSel : [id])),
      };
    } else {
      nextPages = s.pages.map((p) =>
        p.id === s.activePageId
          ? { ...p, rootIds: p.rootIds.flatMap((id) => (id === grp.id ? newSel : [id])) }
          : p
      );
    }
    set({ nodes: nextNodes, pages: nextPages, selectedIds: newSel });
    get().pushHistory();
  },

  frameSelection: () => {
    const s = get();
    if (s.selectedIds.length === 0) return;
    const targets = s.selectedIds.map((id) => s.nodes[id]).filter(Boolean);
    const parentId = targets[0].parentId;
    const minX = Math.min(...targets.map((t) => t.x));
    const minY = Math.min(...targets.map((t) => t.y));
    const maxX = Math.max(...targets.map((t) => t.x + t.width));
    const maxY = Math.max(...targets.map((t) => t.y + t.height));

    const fid = uid('frame');
    const frameNode: SceneNode = {
      id: fid,
      parentId,
      type: 'frame',
      name: 'Frame',
      x: minX,
      y: minY,
      width: Math.max(40, maxX - minX),
      height: Math.max(40, maxY - minY),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      clipContent: true,
      cornerRadius: 0,
      fills: [{ id: uid('f'), type: 'solid', color: '#FFFFFF', opacity: 1, visible: true }],
      strokes: [],
      effects: [],
      childrenIds: targets.map((t) => t.id),
    };

    const nextNodes = { ...s.nodes, [fid]: frameNode };
    for (const t of targets) {
      nextNodes[t.id] = { ...t, parentId: fid, x: t.x - minX, y: t.y - minY };
    }
    const selSet = new Set(s.selectedIds);
    let nextPages = s.pages;
    if (parentId && nextNodes[parentId]) {
      nextNodes[parentId] = {
        ...nextNodes[parentId],
        childrenIds: [
          ...(nextNodes[parentId].childrenIds || []).filter((id) => !selSet.has(id)),
          fid,
        ],
      };
    } else {
      nextPages = s.pages.map((p) =>
        p.id === s.activePageId
          ? { ...p, rootIds: [...p.rootIds.filter((id) => !selSet.has(id)), fid] }
          : p
      );
    }
    set({ nodes: nextNodes, pages: nextPages, selectedIds: [fid] });
    get().pushHistory();
  },

  createComponentFromSelected: () => {
    const s = get();
    if (s.selectedIds.length !== 1) return;
    get().updateNode(s.selectedIds[0], { type: 'component' }, true);
  },

  deleteSelected: () => {
    const s = get();
    if (s.selectedIds.length === 0) return;
    const toDelete = new Set<string>();
    const collect = (id: string) => {
      toDelete.add(id);
      const n = s.nodes[id];
      if (n?.childrenIds) n.childrenIds.forEach(collect);
    };
    s.selectedIds.forEach(collect);

    const nextNodes: Record<string, SceneNode> = {};
    for (const [id, node] of Object.entries(s.nodes)) {
      if (toDelete.has(id)) continue;
      if (node.childrenIds) {
        nextNodes[id] = {
          ...node,
          childrenIds: node.childrenIds.filter((cid) => !toDelete.has(cid)),
        };
      } else {
        nextNodes[id] = node;
      }
    }

    const nextPages = s.pages.map((p) => ({
      ...p,
      rootIds: p.rootIds.filter((rid) => !toDelete.has(rid)),
    }));

    set({ nodes: nextNodes, pages: nextPages, selectedIds: [], editingTextId: null });
    get().pushHistory();
  },

  duplicateSelected: () => {
    const s = get();
    if (s.selectedIds.length === 0) return;
    const newIds: string[] = [];
    const nextNodes = { ...s.nodes };
    let nextPages = [...s.pages];

    const cloneRec = (origId: string, newParentId: string | null, offset: number): string => {
      const orig = s.nodes[origId];
      const newId = uid(orig.type);
      const cloned: SceneNode = {
        ...JSON.parse(JSON.stringify(orig)),
        id: newId,
        parentId: newParentId,
        x: orig.x + offset,
        y: orig.y + offset,
      };
      if (orig.childrenIds) {
        cloned.childrenIds = orig.childrenIds.map((cid) => cloneRec(cid, newId, 0));
      }
      nextNodes[newId] = cloned;
      return newId;
    };

    for (const id of s.selectedIds) {
      const orig = s.nodes[id];
      if (!orig) continue;
      const newId = cloneRec(id, orig.parentId, 24);
      newIds.push(newId);
      if (orig.parentId && nextNodes[orig.parentId]) {
        nextNodes[orig.parentId] = {
          ...nextNodes[orig.parentId],
          childrenIds: [...(nextNodes[orig.parentId].childrenIds || []), newId],
        };
      } else {
        nextPages = nextPages.map((p) =>
          p.id === s.activePageId ? { ...p, rootIds: [...p.rootIds, newId] } : p
        );
      }
    }

    set({ nodes: nextNodes, pages: nextPages, selectedIds: newIds });
    get().pushHistory();
  },

  copySelected: () => {
    const s = get();
    const copied = s.selectedIds
      .map((id) => s.nodes[id])
      .filter(Boolean)
      .map((n) => JSON.parse(JSON.stringify(n)));
    set({ clipboard: copied });
  },

  pasteClipboard: () => {
    const s = get();
    if (s.clipboard.length === 0) return;
    const nextNodes = { ...s.nodes };
    const newIds: string[] = [];
    let nextPages = [...s.pages];

    for (const item of s.clipboard) {
      const newId = uid(item.type);
      const cloned: SceneNode = {
        ...JSON.parse(JSON.stringify(item)),
        id: newId,
        parentId: null,
        x: item.x + 28,
        y: item.y + 28,
        childrenIds: [],
      };
      nextNodes[newId] = cloned;
      newIds.push(newId);
      nextPages = nextPages.map((p) =>
        p.id === s.activePageId ? { ...p, rootIds: [...p.rootIds, newId] } : p
      );
    }

    set({ nodes: nextNodes, pages: nextPages, selectedIds: newIds });
    get().pushHistory();
  },

  toggleVisibility: (id) => {
    set((s) => {
      const n = s.nodes[id];
      if (!n) return s;
      return { nodes: { ...s.nodes, [id]: { ...n, visible: !n.visible } } };
    });
    get().pushHistory();
  },

  toggleLock: (id) => {
    set((s) => {
      const n = s.nodes[id];
      if (!n) return s;
      return { nodes: { ...s.nodes, [id]: { ...n, locked: !n.locked } } };
    });
    get().pushHistory();
  },

  renameNode: (id, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    get().updateNode(id, { name: trimmed }, true);
  },

  reorderLayer: (dragId, targetId) => {
    if (dragId === targetId) return;
    const s = get();
    const drag = s.nodes[dragId];
    const target = s.nodes[targetId];
    if (!drag || !target) return;

    const nextPages = s.pages.map((p) => {
      if (p.id !== s.activePageId) return p;
      if (drag.parentId === null && target.parentId === null) {
        const arr = p.rootIds.filter((i) => i !== dragId);
        const idx = arr.indexOf(targetId);
        if (idx === -1) return p;
        arr.splice(idx, 0, dragId);
        return { ...p, rootIds: arr };
      }
      return p;
    });

    let nextNodes = { ...s.nodes };
    if (drag.parentId && drag.parentId === target.parentId) {
      const parent = nextNodes[drag.parentId];
      if (parent?.childrenIds) {
        const arr = parent.childrenIds.filter((i) => i !== dragId);
        const idx = arr.indexOf(targetId);
        if (idx !== -1) {
          arr.splice(idx, 0, dragId);
          nextNodes[drag.parentId] = { ...parent, childrenIds: arr };
          nextNodes = applyAutoLayoutToParent(drag.parentId, nextNodes);
        }
      }
    }

    set({ pages: nextPages, nodes: nextNodes });
    get().pushHistory();
  },

  bringForward: () => {
    const s = get();
    if (s.selectedIds.length !== 1) return;
    const id = s.selectedIds[0];
    const node = s.nodes[id];
    if (!node) return;
    if (!node.parentId) {
      set((st) => ({
        pages: st.pages.map((p) => {
          if (p.id !== st.activePageId) return p;
          const idx = p.rootIds.indexOf(id);
          if (idx === -1 || idx === p.rootIds.length - 1) return p;
          const arr = [...p.rootIds];
          [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
          return { ...p, rootIds: arr };
        }),
      }));
    } else {
      const parent = s.nodes[node.parentId];
      if (!parent?.childrenIds) return;
      const idx = parent.childrenIds.indexOf(id);
      if (idx === -1 || idx === parent.childrenIds.length - 1) return;
      const arr = [...parent.childrenIds];
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      set((st) => ({
        nodes: { ...st.nodes, [parent.id]: { ...parent, childrenIds: arr } },
      }));
    }
    get().pushHistory();
  },

  sendBackward: () => {
    const s = get();
    if (s.selectedIds.length !== 1) return;
    const id = s.selectedIds[0];
    const node = s.nodes[id];
    if (!node) return;
    if (!node.parentId) {
      set((st) => ({
        pages: st.pages.map((p) => {
          if (p.id !== st.activePageId) return p;
          const idx = p.rootIds.indexOf(id);
          if (idx <= 0) return p;
          const arr = [...p.rootIds];
          [arr[idx], arr[idx - 1]] = [arr[idx - 1], arr[idx]];
          return { ...p, rootIds: arr };
        }),
      }));
    } else {
      const parent = s.nodes[node.parentId];
      if (!parent?.childrenIds) return;
      const idx = parent.childrenIds.indexOf(id);
      if (idx <= 0) return;
      const arr = [...parent.childrenIds];
      [arr[idx], arr[idx - 1]] = [arr[idx - 1], arr[idx]];
      set((st) => ({
        nodes: { ...st.nodes, [parent.id]: { ...parent, childrenIds: arr } },
      }));
    }
    get().pushHistory();
  },

  alignSelected: (alignment) => {
    const s = get();
    if (s.selectedIds.length === 0) return;
    const targets = s.selectedIds.map((id) => s.nodes[id]).filter(Boolean);
    if (targets.length === 1) {
      const t = targets[0];
      if (!t.parentId || !s.nodes[t.parentId]) return;
      const p = s.nodes[t.parentId];
      const patch: Partial<SceneNode> = {};
      if (alignment === 'left') patch.x = 0;
      if (alignment === 'center-x') patch.x = (p.width - t.width) / 2;
      if (alignment === 'right') patch.x = p.width - t.width;
      if (alignment === 'top') patch.y = 0;
      if (alignment === 'center-y') patch.y = (p.height - t.height) / 2;
      if (alignment === 'bottom') patch.y = p.height - t.height;
      get().updateNode(t.id, patch, true);
      return;
    }

    const minX = Math.min(...targets.map((n) => n.x));
    const maxX = Math.max(...targets.map((n) => n.x + n.width));
    const minY = Math.min(...targets.map((n) => n.y));
    const maxY = Math.max(...targets.map((n) => n.y + n.height));
    const updates = targets.map((n) => {
      const patch: Partial<SceneNode> = {};
      if (alignment === 'left') patch.x = minX;
      if (alignment === 'center-x') patch.x = (minX + maxX - n.width) / 2;
      if (alignment === 'right') patch.x = maxX - n.width;
      if (alignment === 'top') patch.y = minY;
      if (alignment === 'center-y') patch.y = (minY + maxY - n.height) / 2;
      if (alignment === 'bottom') patch.y = maxY - n.height;
      return { id: n.id, patch };
    });
    get().updateNodesBulk(updates);
    get().pushHistory();
  },

  addVariable: (v) => {
    set((s) => ({ variables: [...s.variables, { ...v, id: uid('var') }] }));
    saveState(get());
  },
  updateVariable: (id, patch) => {
    set((s) => {
      const variables = s.variables.map((v) => (v.id === id ? { ...v, ...patch } : v));
      const updated = variables.find((v) => v.id === id);
      const nextNodes = { ...s.nodes };
      if (updated) {
        const col = s.theme === 'dark' ? updated.dark : updated.light;
        for (const n of Object.values(nextNodes)) {
          if (n.fills.some((f) => f.variableId === id)) {
            nextNodes[n.id] = {
              ...n,
              fills: n.fills.map((f) => (f.variableId === id ? { ...f, color: col } : f)),
            };
          }
        }
      }
      return { variables, nodes: nextNodes };
    });
    saveState(get());
  },
  deleteVariable: (id) => {
    set((s) => ({ variables: s.variables.filter((v) => v.id !== id) }));
    saveState(get());
  },
  applyVariableToFill: (nodeId, fillIndex, varId) => {
    const s = get();
    const v = s.variables.find((vr) => vr.id === varId);
    const n = s.nodes[nodeId];
    if (!v || !n) return;
    const fills = [...n.fills];
    fills[fillIndex] = {
      ...fills[fillIndex],
      color: s.theme === 'dark' ? v.dark : v.light,
      variableId: varId,
    };
    get().updateNode(nodeId, { fills }, true);
  },

  addCommentReply: (nodeId, text) => {
    const s = get();
    const n = s.nodes[nodeId];
    if (!n || !text.trim()) return;
    const reply = {
      id: uid('rep'),
      author: 'You',
      text: text.trim(),
      createdAt: 'Just now',
    };
    get().updateNode(
      nodeId,
      { commentReplies: [...(n.commentReplies || []), reply] },
      true
    );
  },

  toggleResolveComment: (nodeId) => {
    const s = get();
    const n = s.nodes[nodeId];
    if (!n) return;
    get().updateNode(nodeId, { commentResolved: !n.commentResolved }, true);
  },

  loadDocument: (doc) => {
    const pages = JSON.parse(JSON.stringify(doc.pages));
    const nodes = JSON.parse(JSON.stringify(doc.nodes));
    const activePageId = doc.activePageId || pages[0]?.id || 'page_1';
    const firstRoot = pages.find((p: Page) => p.id === activePageId)?.rootIds?.[0];
    set({
      fileName: doc.name,
      pages,
      nodes,
      activePageId,
      variables: doc.variables.length ? JSON.parse(JSON.stringify(doc.variables)) : DEFAULT_VARIABLES,
      selectedIds: firstRoot ? [firstRoot] : [],
      editingTextId: null,
      activeCommentId: null,
      history: [
        cloneSnapshot({
          pages,
          nodes,
          selectedIds: firstRoot ? [firstRoot] : [],
          activePageId,
        }),
      ],
      historyIndex: 0,
    });
    setTimeout(() => get().fitToScreen(), 60);
  },

  resetDocument: () => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = createInitialData();
    set({
      pages: fresh.pages,
      nodes: fresh.nodes,
      activePageId: fresh.activePageId,
      variables: DEFAULT_VARIABLES,
      selectedIds: ['frame_card'],
      editingTextId: null,
      activeCommentId: null,
      history: [
        cloneSnapshot({
          pages: fresh.pages,
          nodes: fresh.nodes,
          selectedIds: ['frame_card'],
          activePageId: fresh.activePageId,
        }),
      ],
      historyIndex: 0,
    });
    setTimeout(() => get().fitToScreen(), 50);
  },
}));
