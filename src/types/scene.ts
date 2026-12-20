export type NodeType =
  | 'frame'
  | 'section'
  | 'group'
  | 'rectangle'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'polygon'
  | 'star'
  | 'vector'
  | 'text'
  | 'image'
  | 'component'
  | 'comment';

export type ToolType =
  | 'move'
  | 'hand'
  | 'scale'
  | 'frame'
  | 'section'
  | 'rectangle'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'polygon'
  | 'star'
  | 'pen'
  | 'pencil'
  | 'text'
  | 'comment';

export type RightTab = 'design' | 'prototype';
export type LeftTab = 'layers' | 'assets';
export type ModeType = 'design' | 'dev';
export type ThemeMode = 'light' | 'dark';

export type BlendModeType =
  | 'source-over'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten';

export interface Fill {
  id: string;
  type: 'solid' | 'linear' | 'radial' | 'angular';
  color: string;
  secondaryColor?: string;
  angle?: number;
  opacity: number;
  visible: boolean;
  variableId?: string;
}

export interface Stroke {
  id: string;
  color: string;
  width: number;
  opacity: number;
  visible: boolean;
  position: 'inside' | 'center' | 'outside';
  dashed?: boolean;
  variableId?: string;
}

export interface Effect {
  id: string;
  type: 'drop-shadow' | 'inner-shadow' | 'layer-blur';
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  visible: boolean;
}

export interface LayoutGrid {
  id: string;
  pattern: 'grid' | 'columns' | 'rows';
  size: number;
  count: number;
  gutter: number;
  margin: number;
  color: string;
  opacity: number;
  visible: boolean;
}

export interface TextStyle {
  content: string;
  fontSize: number;
  fontWeight: 400 | 500 | 600 | 700;
  fontFamily: string;
  lineHeight: number;
  letterSpacing: number;
  textAlign: 'left' | 'center' | 'right';
  textCase?: 'original' | 'upper' | 'lower' | 'title';
  underline?: boolean;
  strikethrough?: boolean;
}

export interface AutoLayoutConfig {
  enabled: boolean;
  direction: 'horizontal' | 'vertical' | 'wrap' | 'grid';
  columns?: number;
  gap: number;
  paddingTop: number;
  paddingRight: number;
  paddingBottom: number;
  paddingLeft: number;
  align: 'start' | 'center' | 'end';
  justify: 'start' | 'center' | 'end' | 'space-between';
}

export type BooleanOpType = 'union' | 'subtract' | 'intersect' | 'exclude';

export interface ConstraintsConfig {
  horizontal: 'left' | 'right' | 'center' | 'left-right' | 'scale';
  vertical: 'top' | 'bottom' | 'center' | 'top-bottom' | 'scale';
}

export interface CornerRadii {
  tl: number;
  tr: number;
  br: number;
  bl: number;
}

export interface VectorPoint {
  x: number; // normalized 0..1 relative to width or local px
  y: number;
}

export interface CommentReply {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface ColorVariable {
  id: string;
  name: string;
  light: string;
  dark: string;
}

export interface SceneNode {
  id: string;
  parentId: string | null;
  type: NodeType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  flipX?: boolean;
  flipY?: boolean;
  lockAspect?: boolean;
  opacity: number;
  blendMode?: BlendModeType;
  visible: boolean;
  locked: boolean;
  clipContent?: boolean;
  cornerRadius: number;
  cornerSmoothing?: number;
  cornerRadii?: CornerRadii;
  independentCorners?: boolean;
  booleanOp?: BooleanOpType;
  readyForDev?: boolean;
  annotation?: string;
  fills: Fill[];
  strokes: Stroke[];
  effects: Effect[];
  layoutGrids?: LayoutGrid[];
  text?: TextStyle;
  imageSrc?: string;
  vectorPoints?: VectorPoint[];
  vectorClosed?: boolean;
  childrenIds?: string[];
  autoLayout?: AutoLayoutConfig;
  constraints?: ConstraintsConfig;
  prototype?: {
    targetId?: string;
    trigger: 'on-click' | 'while-hovering' | 'after-delay';
    transition: 'instant' | 'dissolve' | 'smart-animate';
  };
  commentText?: string;
  commentAuthor?: string;
  commentResolved?: boolean;
  commentReplies?: CommentReply[];
}

export interface Page {
  id: string;
  name: string;
  backgroundColor: string;
  rootIds: string[];
}

export interface SnapGuide {
  axis: 'x' | 'y';
  position: number;
  start: number;
  end: number;
}

export interface MeasureLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
}

export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export interface ContextMenuState {
  x: number;
  y: number;
  nodeId: string | null;
}

export const FRAME_PRESETS = [
  { name: 'iPhone 16 Pro', width: 402, height: 874 },
  { name: 'iPhone 16', width: 390, height: 844 },
  { name: 'Android Compact', width: 412, height: 917 },
  { name: 'iPad Pro 11"', width: 834, height: 1194 },
  { name: 'Desktop', width: 1440, height: 1024 },
  { name: 'MacBook Pro 14"', width: 1512, height: 982 },
  { name: 'Instagram Post', width: 1080, height: 1080 },
  { name: 'X / Twitter Header', width: 1500, height: 500 },
] as const;
