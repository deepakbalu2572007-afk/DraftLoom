import { ColorVariable, Page, SceneNode } from '../types/scene';

export interface TemplateDefinition {
  id: string;
  name: string;
  category: 'UI Kit' | 'Dashboard' | 'Design System' | 'Marketing' | 'Blank';
  description: string;
  accent: string;
  build: () => { pages: Page[]; nodes: Record<string, SceneNode>; activePageId: string };
}

export const DEFAULT_VARIABLES: ColorVariable[] = [
  { id: 'var_brand', name: 'brand/primary', light: '#0D99FF', dark: '#0C8CE9' },
  { id: 'var_purple', name: 'accent/component', light: '#9747FF', dark: '#A855F7' },
  { id: 'var_green', name: 'accent/dev', light: '#14AE5C', dark: '#22C55E' },
  { id: 'var_surface', name: 'surface/card', light: '#FFFFFF', dark: '#2C2C2C' },
  { id: 'var_text', name: 'text/primary', light: '#111827', dark: '#F9FAFB' },
];

export function buildShowcaseTemplate(): {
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
        { id: 'e_m1', type: 'drop-shadow', x: 0, y: 20, blur: 50, spread: -10, color: '#000000', opacity: 0.14, visible: true },
      ],
      childrenIds: ['m_hero', 'm_badge', 'm_title', 'm_sub', 'm_card1', 'm_card2', 'm_btn', 'm_btn_label', 'm_pill'],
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
      fills: [{ id: 'f_h', type: 'linear', color: '#0D99FF', secondaryColor: '#9747FF', angle: 135, opacity: 1, visible: true }],
      strokes: [],
      effects: [{ id: 'e_h', type: 'drop-shadow', x: 0, y: 12, blur: 28, spread: 0, color: '#0D99FF', opacity: 0.25, visible: true }],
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
      effects: [{ id: 'e_btn', type: 'drop-shadow', x: 0, y: 8, blur: 18, spread: 0, color: '#0D99FF', opacity: 0.3, visible: true }],
      prototype: { targetId: 'frame_card', trigger: 'on-click', transition: 'smart-animate' },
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
      effects: [{ id: 'e_dk', type: 'drop-shadow', x: 0, y: 16, blur: 40, spread: -8, color: '#000000', opacity: 0.1, visible: true }],
      childrenIds: ['d_dot1', 'd_dot2', 'd_dot3', 'd_title', 'd_sub', 'd_bar1', 'd_bar2', 'd_bar3', 'd_orb'],
    },
    d_dot1: {
      id: 'd_dot1', parentId: 'frame_card', type: 'ellipse', name: 'Dot Red', x: 24, y: 22, width: 12, height: 12, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'f_r', type: 'solid', color: '#FF5F57', opacity: 1, visible: true }], strokes: [], effects: [],
    },
    d_dot2: {
      id: 'd_dot2', parentId: 'frame_card', type: 'ellipse', name: 'Dot Yellow', x: 44, y: 22, width: 12, height: 12, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'f_y', type: 'solid', color: '#FEBC2E', opacity: 1, visible: true }], strokes: [], effects: [],
    },
    d_dot3: {
      id: 'd_dot3', parentId: 'frame_card', type: 'ellipse', name: 'Dot Green', x: 64, y: 22, width: 12, height: 12, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'f_g', type: 'solid', color: '#28C840', opacity: 1, visible: true }], strokes: [], effects: [],
    },
    d_title: {
      id: 'd_title', parentId: 'frame_card', type: 'text', name: 'Card Title', x: 32, y: 72, width: 340, height: 36, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'f_dt', type: 'solid', color: '#1E1E1E', opacity: 1, visible: true }], strokes: [], effects: [],
      text: { content: 'DraftLoom Workspace', fontSize: 26, fontWeight: 700, fontFamily: 'Inter', lineHeight: 32, letterSpacing: -0.5, textAlign: 'left' },
    },
    d_sub: {
      id: 'd_sub', parentId: 'frame_card', type: 'text', name: 'Card Description', x: 32, y: 112, width: 360, height: 22, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'f_ds', type: 'solid', color: '#6E6E6E', opacity: 1, visible: true }], strokes: [], effects: [],
      text: { content: 'Press Ctrl+K for Quick Actions or Shift+A for Auto Layout.', fontSize: 13, fontWeight: 400, fontFamily: 'Inter', lineHeight: 19, letterSpacing: 0, textAlign: 'left' },
    },
    d_bar1: {
      id: 'd_bar1', parentId: 'frame_card', type: 'rectangle', name: 'Metric Bar 1', x: 32, y: 230, width: 72, height: 92, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 10,
      fills: [{ id: 'f_b1', type: 'solid', color: '#0D99FF', opacity: 1, visible: true }], strokes: [], effects: [],
    },
    d_bar2: {
      id: 'd_bar2', parentId: 'frame_card', type: 'rectangle', name: 'Metric Bar 2', x: 120, y: 184, width: 72, height: 138, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 10,
      fills: [{ id: 'f_b2', type: 'solid', color: '#9747FF', opacity: 1, visible: true }], strokes: [], effects: [],
    },
    d_bar3: {
      id: 'd_bar3', parentId: 'frame_card', type: 'rectangle', name: 'Metric Bar 3', x: 208, y: 208, width: 72, height: 114, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 10,
      fills: [{ id: 'f_b3', type: 'solid', color: '#14AE5C', opacity: 1, visible: true }], strokes: [], effects: [],
    },
    d_orb: {
      id: 'd_orb', parentId: 'frame_card', type: 'ellipse', name: 'Gradient Sphere', x: 360, y: 148, width: 160, height: 160, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'f_orb', type: 'linear', color: '#14AE5C', secondaryColor: '#0D99FF', angle: 135, opacity: 1, visible: true }],
      strokes: [], effects: [{ id: 'e_orb', type: 'drop-shadow', x: 0, y: 14, blur: 32, spread: 0, color: '#0D99FF', opacity: 0.28, visible: true }],
    },
    comment_1: {
      id: 'comment_1', parentId: null, type: 'comment', name: 'Comment #1', x: 492, y: 56, width: 28, height: 28, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 14,
      fills: [{ id: 'f_cm', type: 'solid', color: '#0D99FF', opacity: 1, visible: true }], strokes: [], effects: [],
      commentAuthor: 'You', commentText: 'Click any comment pin to read or reply! Try Ctrl+K for Quick Actions.', commentResolved: false, commentReplies: [],
    },
  };

  return {
    activePageId: 'page_1',
    pages: [
      { id: 'page_1', name: 'Page 1 — Design Showcase', backgroundColor: '#F5F5F5', rootIds: ['frame_mobile', 'frame_card', 'comment_1'] },
      { id: 'page_2', name: 'Components', backgroundColor: '#F5F5F5', rootIds: [] },
    ],
    nodes,
  };
}

function buildSaasDashboardTemplate() {
  const nodes: Record<string, SceneNode> = {
    dash_frame: {
      id: 'dash_frame', parentId: null, type: 'frame', name: 'SaaS Dashboard — 1440', x: 80, y: 60, width: 1020, height: 640, rotation: 0, opacity: 1, visible: true, locked: false, clipContent: true, cornerRadius: 16, readyForDev: true,
      fills: [{ id: 'df1', type: 'solid', color: '#F8FAFC', opacity: 1, visible: true }],
      strokes: [{ id: 'ds1', color: '#E2E8F0', width: 1, opacity: 1, visible: true, position: 'outside' }],
      effects: [{ id: 'de1', type: 'drop-shadow', x: 0, y: 20, blur: 48, spread: -12, color: '#0F172A', opacity: 0.12, visible: true }],
      childrenIds: ['dash_sidebar', 'dash_title', 'dash_kpi1', 'dash_kpi2', 'dash_kpi3', 'dash_chart', 'dash_kpi1_lbl', 'dash_kpi2_lbl', 'dash_kpi3_lbl'],
    },
    dash_sidebar: {
      id: 'dash_sidebar', parentId: 'dash_frame', type: 'rectangle', name: 'Sidebar', x: 0, y: 0, width: 220, height: 640, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'df2', type: 'solid', color: '#0F172A', opacity: 1, visible: true }], strokes: [], effects: [],
    },
    dash_title: {
      id: 'dash_title', parentId: 'dash_frame', type: 'text', name: 'Page Heading', x: 256, y: 36, width: 380, height: 36, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'df3', type: 'solid', color: '#0F172A', opacity: 1, visible: true }], strokes: [], effects: [],
      text: { content: 'Revenue Analytics', fontSize: 26, fontWeight: 700, fontFamily: 'Inter', lineHeight: 32, letterSpacing: -0.5, textAlign: 'left' },
    },
    dash_kpi1: {
      id: 'dash_kpi1', parentId: 'dash_frame', type: 'rectangle', name: 'KPI Revenue', x: 256, y: 98, width: 226, height: 120, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 14,
      fills: [{ id: 'df4', type: 'solid', color: '#FFFFFF', opacity: 1, visible: true }], strokes: [{ id: 'ds2', color: '#E2E8F0', width: 1, opacity: 1, visible: true, position: 'inside' }], effects: [],
    },
    dash_kpi1_lbl: {
      id: 'dash_kpi1_lbl', parentId: 'dash_frame', type: 'text', name: 'KPI 1 Value', x: 280, y: 138, width: 180, height: 34, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'df4t', type: 'solid', color: '#0D99FF', opacity: 1, visible: true }], strokes: [], effects: [],
      text: { content: '$142,800', fontSize: 28, fontWeight: 700, fontFamily: 'Inter', lineHeight: 32, letterSpacing: -0.5, textAlign: 'left' },
    },
    dash_kpi2: {
      id: 'dash_kpi2', parentId: 'dash_frame', type: 'rectangle', name: 'KPI Users', x: 502, y: 98, width: 226, height: 120, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 14,
      fills: [{ id: 'df5', type: 'solid', color: '#FFFFFF', opacity: 1, visible: true }], strokes: [{ id: 'ds3', color: '#E2E8F0', width: 1, opacity: 1, visible: true, position: 'inside' }], effects: [],
    },
    dash_kpi2_lbl: {
      id: 'dash_kpi2_lbl', parentId: 'dash_frame', type: 'text', name: 'KPI 2 Value', x: 526, y: 138, width: 180, height: 34, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'df5t', type: 'solid', color: '#9747FF', opacity: 1, visible: true }], strokes: [], effects: [],
      text: { content: '24,510', fontSize: 28, fontWeight: 700, fontFamily: 'Inter', lineHeight: 32, letterSpacing: -0.5, textAlign: 'left' },
    },
    dash_kpi3: {
      id: 'dash_kpi3', parentId: 'dash_frame', type: 'rectangle', name: 'KPI Growth', x: 748, y: 98, width: 226, height: 120, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 14,
      fills: [{ id: 'df6', type: 'solid', color: '#FFFFFF', opacity: 1, visible: true }], strokes: [{ id: 'ds4', color: '#E2E8F0', width: 1, opacity: 1, visible: true, position: 'inside' }], effects: [],
    },
    dash_kpi3_lbl: {
      id: 'dash_kpi3_lbl', parentId: 'dash_frame', type: 'text', name: 'KPI 3 Value', x: 772, y: 138, width: 180, height: 34, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'df6t', type: 'solid', color: '#14AE5C', opacity: 1, visible: true }], strokes: [], effects: [],
      text: { content: '+38.4%', fontSize: 28, fontWeight: 700, fontFamily: 'Inter', lineHeight: 32, letterSpacing: -0.5, textAlign: 'left' },
    },
    dash_chart: {
      id: 'dash_chart', parentId: 'dash_frame', type: 'rectangle', name: 'Analytics Area', x: 256, y: 246, width: 718, height: 348, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 16,
      fills: [{ id: 'df7', type: 'linear', color: '#EEF2FF', secondaryColor: '#E0F2FE', angle: 135, opacity: 1, visible: true }],
      strokes: [{ id: 'ds5', color: '#CBD5E1', width: 1, opacity: 1, visible: true, position: 'inside' }], effects: [],
    },
  };
  return {
    activePageId: 'page_dash',
    pages: [{ id: 'page_dash', name: 'Dashboard Views', backgroundColor: '#F5F5F5', rootIds: ['dash_frame'] }],
    nodes,
  };
}

function buildDesignSystemTemplate() {
  const nodes: Record<string, SceneNode> = {
    ds_frame: {
      id: 'ds_frame', parentId: null, type: 'frame', name: 'Design System — Foundations', x: 80, y: 60, width: 840, height: 520, rotation: 0, opacity: 1, visible: true, locked: false, clipContent: true, cornerRadius: 16,
      fills: [{ id: 'dsf1', type: 'solid', color: '#FFFFFF', opacity: 1, visible: true }], strokes: [{ id: 'dss1', color: '#E6E6E6', width: 1, opacity: 1, visible: true, position: 'outside' }], effects: [],
      childrenIds: ['ds_h', 'c_blue', 'c_purple', 'c_green', 'c_orange', 'btn_p', 'btn_s'],
    },
    ds_h: {
      id: 'ds_h', parentId: 'ds_frame', type: 'text', name: 'Title', x: 40, y: 36, width: 420, height: 36, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 0,
      fills: [{ id: 'dsh', type: 'solid', color: '#1E1E1E', opacity: 1, visible: true }], strokes: [], effects: [],
      text: { content: 'Brand Tokens & Components', fontSize: 28, fontWeight: 700, fontFamily: 'Inter', lineHeight: 34, letterSpacing: -0.5, textAlign: 'left' },
    },
    c_blue: { id: 'c_blue', parentId: 'ds_frame', type: 'rectangle', name: 'Token / Blue', x: 40, y: 110, width: 160, height: 120, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 14, fills: [{ id: 'cb', type: 'solid', color: '#0D99FF', opacity: 1, visible: true }], strokes: [], effects: [] },
    c_purple: { id: 'c_purple', parentId: 'ds_frame', type: 'rectangle', name: 'Token / Purple', x: 224, y: 110, width: 160, height: 120, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 14, fills: [{ id: 'cp', type: 'solid', color: '#9747FF', opacity: 1, visible: true }], strokes: [], effects: [] },
    c_green: { id: 'c_green', parentId: 'ds_frame', type: 'rectangle', name: 'Token / Green', x: 408, y: 110, width: 160, height: 120, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 14, fills: [{ id: 'cg', type: 'solid', color: '#14AE5C', opacity: 1, visible: true }], strokes: [], effects: [] },
    c_orange: { id: 'c_orange', parentId: 'ds_frame', type: 'rectangle', name: 'Token / Guide', x: 592, y: 110, width: 160, height: 120, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 14, fills: [{ id: 'co', type: 'solid', color: '#F24822', opacity: 1, visible: true }], strokes: [], effects: [] },
    btn_p: { id: 'btn_p', parentId: 'ds_frame', type: 'component', name: 'Button / Primary', x: 40, y: 290, width: 200, height: 52, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 10, fills: [{ id: 'bp', type: 'solid', color: '#0D99FF', opacity: 1, visible: true }], strokes: [], effects: [] },
    btn_s: { id: 'btn_s', parentId: 'ds_frame', type: 'component', name: 'Button / Accent', x: 264, y: 290, width: 200, height: 52, rotation: 0, opacity: 1, visible: true, locked: false, cornerRadius: 10, fills: [{ id: 'bs', type: 'solid', color: '#9747FF', opacity: 1, visible: true }], strokes: [], effects: [] },
  };
  return {
    activePageId: 'page_ds',
    pages: [{ id: 'page_ds', name: 'Foundations', backgroundColor: '#F5F5F5', rootIds: ['ds_frame'] }],
    nodes,
  };
}

function buildBlankTemplate() {
  return {
    activePageId: 'page_1',
    pages: [{ id: 'page_1', name: 'Page 1', backgroundColor: '#F5F5F5', rootIds: [] }],
    nodes: {},
  };
}

export const TEMPLATES: TemplateDefinition[] = [
  {
    id: 'tpl_showcase',
    name: 'Mobile App + Web Card Kit',
    category: 'UI Kit',
    description: 'iPhone 16 screen with interactive prototype links and a Dev-ready overview card.',
    accent: 'linear-gradient(135deg, #0D99FF, #9747FF)',
    build: buildShowcaseTemplate,
  },
  {
    id: 'tpl_saas',
    name: 'SaaS Analytics Dashboard',
    category: 'Dashboard',
    description: '1440px executive analytics frame with dark sidebar, KPI tiles, and chart zone.',
    accent: 'linear-gradient(135deg, #0F172A, #0D99FF)',
    build: buildSaasDashboardTemplate,
  },
  {
    id: 'tpl_ds',
    name: 'Design System Starter',
    category: 'Design System',
    description: 'Color token swatches and reusable component library starters.',
    accent: 'linear-gradient(135deg, #9747FF, #14AE5C)',
    build: buildDesignSystemTemplate,
  },
  {
    id: 'tpl_blank',
    name: 'Blank Design File',
    category: 'Blank',
    description: 'Start fresh on an infinite canvas with default brand variables.',
    accent: 'linear-gradient(135deg, #E5E7EB, #CBD5E1)',
    build: buildBlankTemplate,
  },
];
