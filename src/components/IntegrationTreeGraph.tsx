import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  ArrowLeftRight,
  ArrowUpDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Crosshair,
  Flame,
  GitBranch,
  Link2,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Scan,
  Search,
  Sparkles,
  Table2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { SkillData } from '../types';
import { getText } from '../i18n';
import { useProgressStore } from '../store/useProgressStore';
import { MathText } from './MathText';
import {
  NODE_PARENT_MAP,
  TREE_NODE_MAP,
  TREE_ROOT,
  flattenTreeNodes,
  getAncestorChain,
  type BilingualText,
  type TreeAccent,
  type TreeNode,
} from '../data/integrationTree';

export type PriorityFilter = 'high' | 'repeat' | 'any_final' | 'all';
export type SortMode = 'priority' | 'standard';

export interface IntegrationTreeGraphProps {
  skillById: Map<string, SkillData>;
  focusRequest: { nodeId: string; nonce: number } | null;
  renderNodeDetails: (node: TreeNode, onJumpToNode: (targetId: string) => void) => React.ReactNode;
  showLookalikes: boolean;
  onToggleLookalikes: () => void;
}

type Orientation = 'horizontal' | 'vertical';

interface PriorityMeta {
  finalCount: number;
  recentCount: number;
  maxSkillFinals: number;
  bestTier: number;
}

interface PositionedNode {
  node: TreeNode;
  depth: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LayoutEdge {
  sourceId: string;
  targetId: string;
  accent: TreeAccent;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface TreeLayout {
  nodes: PositionedNode[];
  edges: LayoutEdge[];
  nodeMap: Map<string, PositionedNode>;
  bounds: { minX: number; minY: number; maxX: number; maxY: number; width: number; height: number };
}

interface Camera {
  x: number;
  y: number;
  scale: number;
}

const STROKE_HEX: Record<TreeAccent, { stroke: string; glow: string }> = {
  teal: { stroke: '#0f766e', glow: '#14b8a6' },
  sky: { stroke: '#0369a1', glow: '#38bdf8' },
  indigo: { stroke: '#4338ca', glow: '#818cf8' },
  violet: { stroke: '#6d28d9', glow: '#a78bfa' },
  amber: { stroke: '#b45309', glow: '#f59e0b' },
  rose: { stroke: '#be123c', glow: '#fb7185' },
  emerald: { stroke: '#047857', glow: '#34d399' },
  slate: { stroke: '#475569', glow: '#94a3b8' },
};

const NODE_STYLE: Record<
  TreeAccent,
  { badge: string; cardBorder: string; activeRing: string; texChip: string }
> = {
  teal: {
    badge: 'bg-teal-700 text-white',
    cardBorder: 'border-teal-300/90 hover:border-teal-500 dark:border-teal-800/80 dark:hover:border-teal-500',
    activeRing: 'border-teal-600 ring-2 ring-teal-500/40 shadow-lg shadow-teal-900/10 dark:border-teal-400',
    texChip: 'bg-teal-50/90 text-teal-950 border-teal-200 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-800',
  },
  sky: {
    badge: 'bg-sky-700 text-white',
    cardBorder: 'border-sky-300/90 hover:border-sky-500 dark:border-sky-800/80 dark:hover:border-sky-500',
    activeRing: 'border-sky-600 ring-2 ring-sky-500/40 shadow-lg shadow-sky-900/10 dark:border-sky-400',
    texChip: 'bg-sky-50/90 text-sky-950 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800',
  },
  indigo: {
    badge: 'bg-indigo-700 text-white',
    cardBorder: 'border-indigo-300/90 hover:border-indigo-500 dark:border-indigo-800/80 dark:hover:border-indigo-500',
    activeRing: 'border-indigo-600 ring-2 ring-indigo-500/40 shadow-lg shadow-indigo-900/10 dark:border-indigo-400',
    texChip: 'bg-indigo-50/90 text-indigo-950 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800',
  },
  violet: {
    badge: 'bg-violet-700 text-white',
    cardBorder: 'border-violet-300/90 hover:border-violet-500 dark:border-violet-800/80 dark:hover:border-violet-500',
    activeRing: 'border-violet-600 ring-2 ring-violet-500/40 shadow-lg shadow-violet-900/10 dark:border-violet-400',
    texChip: 'bg-violet-50/90 text-violet-950 border-violet-200 dark:bg-violet-950/60 dark:text-violet-200 dark:border-violet-800',
  },
  amber: {
    badge: 'bg-amber-700 text-white',
    cardBorder: 'border-amber-300/90 hover:border-amber-500 dark:border-amber-800/80 dark:hover:border-amber-500',
    activeRing: 'border-amber-600 ring-2 ring-amber-500/40 shadow-lg shadow-amber-900/10 dark:border-amber-400',
    texChip: 'bg-amber-50/90 text-amber-950 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
  },
  rose: {
    badge: 'bg-rose-700 text-white',
    cardBorder: 'border-rose-300/90 hover:border-rose-500 dark:border-rose-800/80 dark:hover:border-rose-500',
    activeRing: 'border-rose-600 ring-2 ring-rose-500/40 shadow-lg shadow-rose-900/10 dark:border-rose-400',
    texChip: 'bg-rose-50/90 text-rose-950 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800',
  },
  emerald: {
    badge: 'bg-emerald-700 text-white',
    cardBorder: 'border-emerald-300/90 hover:border-emerald-500 dark:border-emerald-800/80 dark:hover:border-emerald-500',
    activeRing: 'border-emerald-600 ring-2 ring-emerald-500/40 shadow-lg shadow-emerald-900/10 dark:border-emerald-400',
    texChip: 'bg-emerald-50/90 text-emerald-950 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
  },
  slate: {
    badge: 'bg-slate-700 text-white',
    cardBorder: 'border-slate-300/90 hover:border-slate-500 dark:border-slate-700 dark:hover:border-slate-500',
    activeRing: 'border-slate-600 ring-2 ring-slate-500/40 shadow-lg shadow-slate-900/10 dark:border-slate-400',
    texChip: 'bg-slate-100 text-slate-900 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
  },
};

function computeNodeOwnMeta(node: TreeNode, skillById: Map<string, SkillData>): PriorityMeta {
  let finalCount = 0;
  let recentCount = 0;
  let maxSkillFinals = 0;
  let bestTier = 0;
  for (const sid of node.skillIds) {
    const sk = skillById.get(sid);
    if (!sk) continue;
    finalCount += sk.finalCount;
    recentCount += sk.recentCount;
    if (sk.finalCount > maxSkillFinals) maxSkillFinals = sk.finalCount;
    if (sk.finalTier > 0 && (bestTier === 0 || sk.finalTier < bestTier)) {
      bestTier = sk.finalTier;
    }
  }
  return { finalCount, recentCount, maxSkillFinals, bestTier };
}

function passesFilter(meta: PriorityMeta, filter: PriorityFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'any_final') return meta.finalCount >= 1;
  if (filter === 'repeat') return meta.maxSkillFinals >= 2 || meta.finalCount >= 2;
  return meta.maxSkillFinals >= 3 || meta.finalCount >= 3;
}

function buildFilteredTree(
  root: TreeNode,
  skillById: Map<string, SkillData>,
  filter: PriorityFilter,
  sortMode: SortMode,
): {
  filteredRoot: TreeNode;
  filteredNodeMap: Map<string, TreeNode>;
  metaMap: Map<string, PriorityMeta>;
  visibleLeafCount: number;
} {
  const metaMap = new Map<string, PriorityMeta>();
  const filteredNodeMap = new Map<string, TreeNode>();
  let visibleLeafCount = 0;

  const transform = (node: TreeNode): TreeNode | null => {
    const ownMeta = computeNodeOwnMeta(node, skillById);
    const hasDefinedChildren = Boolean(node.children && node.children.length > 0);

    if (!hasDefinedChildren) {
      if (!passesFilter(ownMeta, filter)) return null;
      metaMap.set(node.id, ownMeta);
      filteredNodeMap.set(node.id, node);
      visibleLeafCount++;
      return node;
    }

    const keptChildren: TreeNode[] = [];
    for (const ch of node.children ?? []) {
      const nextCh = transform(ch);
      if (nextCh) keptChildren.push(nextCh);
    }

    if (keptChildren.length === 0 && node.id !== 'root') {
      return null;
    }

    if (sortMode === 'priority') {
      keptChildren.sort((a, b) => {
        const ma = metaMap.get(a.id) ?? { finalCount: 0, recentCount: 0, maxSkillFinals: 0, bestTier: 0 };
        const mb = metaMap.get(b.id) ?? { finalCount: 0, recentCount: 0, maxSkillFinals: 0, bestTier: 0 };
        return mb.finalCount - ma.finalCount || mb.recentCount - ma.recentCount;
      });
    }

    let sumFinals = ownMeta.finalCount;
    let sumRecent = ownMeta.recentCount;
    let maxFinals = ownMeta.maxSkillFinals;
    let bestTier = ownMeta.bestTier;

    for (const ch of keptChildren) {
      const cm = metaMap.get(ch.id);
      if (!cm) continue;
      sumFinals += cm.finalCount;
      sumRecent += cm.recentCount;
      if (cm.maxSkillFinals > maxFinals) maxFinals = cm.maxSkillFinals;
      if (cm.bestTier > 0 && (bestTier === 0 || cm.bestTier < bestTier)) {
        bestTier = cm.bestTier;
      }
    }

    const cloned: TreeNode = { ...node, children: keptChildren };
    metaMap.set(cloned.id, {
      finalCount: sumFinals,
      recentCount: sumRecent,
      maxSkillFinals: maxFinals,
      bestTier,
    });
    filteredNodeMap.set(cloned.id, cloned);
    return cloned;
  };

  const filteredRoot = transform(root) ?? { ...root, children: [] };
  return { filteredRoot, filteredNodeMap, metaMap, visibleLeafCount };
}

function collectSubtreeIds(node: TreeNode, out: string[] = []): string[] {
  out.push(node.id);
  for (const ch of node.children ?? []) {
    collectSubtreeIds(ch, out);
  }
  return out;
}

function getNodeDim(node: TreeNode, orientation: Orientation): { w: number; h: number } {
  if (orientation === 'horizontal') {
    return node.id === 'root' ? { w: 214, h: 78 } : { w: 228, h: 76 };
  }
  return node.id === 'root' ? { w: 214, h: 78 } : { w: 204, h: 78 };
}

function computeLayout(
  root: TreeNode,
  expandedIds: Set<string>,
  orientation: Orientation,
): TreeLayout {
  const depthSpacing = orientation === 'horizontal' ? 304 : 146;
  const siblingGap = orientation === 'horizontal' ? 16 : 18;

  const spanMap = new Map<string, number>();

  const measureSpan = (node: TreeNode): number => {
    const dim = getNodeDim(node, orientation);
    const ownSpan = orientation === 'horizontal' ? dim.h : dim.w;
    const isExpanded = expandedIds.has(node.id);
    const children = isExpanded && node.children ? node.children : [];
    if (children.length === 0) {
      spanMap.set(node.id, ownSpan);
      return ownSpan;
    }
    let childrenTotal = 0;
    for (let i = 0; i < children.length; i++) {
      childrenTotal += measureSpan(children[i]);
      if (i > 0) childrenTotal += siblingGap;
    }
    const span = Math.max(ownSpan, childrenTotal);
    spanMap.set(node.id, span);
    return span;
  };

  measureSpan(root);

  const nodes: PositionedNode[] = [];
  const edges: LayoutEdge[] = [];
  const nodeMap = new Map<string, PositionedNode>();

  const assignPositions = (node: TreeNode, depth: number, startCoord: number): PositionedNode => {
    const dim = getNodeDim(node, orientation);
    const subtreeSpan = spanMap.get(node.id) ?? (orientation === 'horizontal' ? dim.h : dim.w);
    const isExpanded = expandedIds.has(node.id);
    const children = isExpanded && node.children ? node.children : [];

    const childCenters: number[] = [];
    const childPosList: PositionedNode[] = [];

    if (children.length > 0) {
      let childrenTotal = 0;
      for (let i = 0; i < children.length; i++) {
        childrenTotal += spanMap.get(children[i].id) ?? 0;
        if (i > 0) childrenTotal += siblingGap;
      }
      let cursor = startCoord + Math.max(0, (subtreeSpan - childrenTotal) / 2);
      for (const ch of children) {
        const chSpan = spanMap.get(ch.id) ?? 0;
        const placed = assignPositions(ch, depth + 1, cursor);
        childPosList.push(placed);
        const center =
          orientation === 'horizontal' ? placed.y + placed.h / 2 : placed.x + placed.w / 2;
        childCenters.push(center);
        cursor += chSpan + siblingGap;
      }
    }

    const crossCenter =
      childCenters.length > 0
        ? (childCenters[0] + childCenters[childCenters.length - 1]) / 2
        : startCoord + subtreeSpan / 2;

    const x =
      orientation === 'horizontal' ? depth * depthSpacing : crossCenter - dim.w / 2;
    const y =
      orientation === 'horizontal' ? crossCenter - dim.h / 2 : depth * depthSpacing;

    const pos: PositionedNode = { node, depth, x, y, w: dim.w, h: dim.h };
    nodes.push(pos);
    nodeMap.set(node.id, pos);

    for (const chPos of childPosList) {
      if (orientation === 'horizontal') {
        edges.push({
          sourceId: node.id,
          targetId: chPos.node.id,
          accent: chPos.node.accent,
          x1: pos.x + pos.w,
          y1: pos.y + pos.h / 2,
          x2: chPos.x,
          y2: chPos.y + chPos.h / 2,
        });
      } else {
        edges.push({
          sourceId: node.id,
          targetId: chPos.node.id,
          accent: chPos.node.accent,
          x1: pos.x + pos.w / 2,
          y1: pos.y + pos.h,
          x2: chPos.x + chPos.w / 2,
          y2: chPos.y,
        });
      }
    }

    return pos;
  };

  assignPositions(root, 0, 0);

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of nodes) {
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.x + n.w > maxX) maxX = n.x + n.w;
    if (n.y + n.h > maxY) maxY = n.y + n.h;
  }

  return {
    nodes,
    edges,
    nodeMap,
    bounds: {
      minX,
      minY,
      maxX,
      maxY,
      width: Math.max(1, maxX - minX),
      height: Math.max(1, maxY - minY),
    },
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export const IntegrationTreeGraph: React.FC<IntegrationTreeGraphProps> = ({
  skillById,
  focusRequest,
  renderNodeDetails,
  showLookalikes,
  onToggleLookalikes,
}) => {
  const { state } = useProgressStore();
  const lang = state.settings.lang;
  const t = getText(lang);
  const tr = t.tree;
  const pickText = useCallback((b: BilingualText) => (lang === 'en' ? b.en : b.ar), [lang]);

  // Priority filter defaults to Repeat Finals (>=2) and Priority Sort!
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('repeat');
  const [sortMode, setSortMode] = useState<SortMode>('priority');
  const [orientation, setOrientation] = useState<Orientation>('horizontal');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['root']));
  // On-demand slide-over Inspector (CLOSED by default)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showCrossLinks, setShowCrossLinks] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFocused, setSearchFocused] = useState<boolean>(false);

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({ w: 960, h: 620 });

  const [camera, setCamera] = useState<Camera>({ x: 40, y: 40, scale: 0.78 });
  const cameraRef = useRef<Camera>(camera);
  cameraRef.current = camera;

  const animRafRef = useRef<number | null>(null);
  const didInitialFitRef = useRef<boolean>(false);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    camX: number;
    camY: number;
    moved: boolean;
  } | null>(null);
  const pinchStartRef = useRef<{
    dist: number;
    midX: number;
    midY: number;
    cam: Camera;
  } | null>(null);
  const suppressClickRef = useRef<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const { filteredRoot, filteredNodeMap, metaMap, visibleLeafCount } = useMemo(
    () => buildFilteredTree(TREE_ROOT, skillById, priorityFilter, sortMode),
    [priorityFilter, skillById, sortMode],
  );

  const layout = useMemo(
    () => computeLayout(filteredRoot, expandedIds, orientation),
    [expandedIds, filteredRoot, orientation],
  );

  const cancelAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  const animateCameraTo = useCallback(
    (target: Camera, duration = 340) => {
      cancelAnim();
      const startCam = cameraRef.current;
      if (duration <= 0) {
        cameraRef.current = target;
        setCamera(target);
        return;
      }
      const startTime = performance.now();
      const step = (now: number) => {
        const raw = clamp((now - startTime) / duration, 0, 1);
        const ease = 1 - Math.pow(1 - raw, 3);
        const next: Camera = {
          x: startCam.x + (target.x - startCam.x) * ease,
          y: startCam.y + (target.y - startCam.y) * ease,
          scale: startCam.scale + (target.scale - startCam.scale) * ease,
        };
        cameraRef.current = next;
        setCamera(next);
        if (raw < 1) {
          animRafRef.current = requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
        }
      };
      animRafRef.current = requestAnimationFrame(step);
    },
    [cancelAnim],
  );

  const fitBoundsIntoViewport = useCallback(
    (
      targetLayout: TreeLayout,
      vw: number,
      vh: number,
      animate = true,
      maxScale = 1.0,
    ) => {
      const padX = vw < 640 ? 28 : 48;
      const padTop = 26;
      const padBottom = vw < 640 ? 64 : 110;
      const availW = Math.max(120, vw - padX * 2);
      const availH = Math.max(120, vh - padTop - padBottom);
      const fitScale = clamp(
        Math.min(availW / targetLayout.bounds.width, availH / targetLayout.bounds.height),
        0.3,
        maxScale,
      );
      const centerX = targetLayout.bounds.minX + targetLayout.bounds.width / 2;
      const centerY = targetLayout.bounds.minY + targetLayout.bounds.height / 2;
      const targetCam: Camera = {
        scale: fitScale,
        x: vw / 2 - centerX * fitScale,
        y: padTop + availH / 2 - centerY * fitScale,
      };
      animateCameraTo(targetCam, animate ? 360 : 0);
    },
    [animateCameraTo],
  );

  // Measure canvas size via ResizeObserver
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setViewport({ w: rect.width, h: rect.height });
        if (!didInitialFitRef.current) {
          didInitialFitRef.current = true;
          fitBoundsIntoViewport(layout, rect.width, rect.height, false, 0.98);
        }
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitBoundsIntoViewport, layout, isFullscreen]);

  // Refit gently when filter changes
  const prevFilterRef = useRef<PriorityFilter>(priorityFilter);
  useEffect(() => {
    if (prevFilterRef.current !== priorityFilter) {
      prevFilterRef.current = priorityFilter;
      if (didInitialFitRef.current) {
        fitBoundsIntoViewport(layout, viewport.w, viewport.h, true, 0.98);
      }
    }
  }, [priorityFilter, layout, viewport.w, viewport.h, fitBoundsIntoViewport]);

  // Escape key closes Drawer first, then Fullscreen
  useEffect(() => {
    if (!selectedNodeId && !isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedNodeId) setSelectedNodeId(null);
        else if (isFullscreen) setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedNodeId, isFullscreen]);

  // Cursor-anchored non-passive wheel zoom
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnim();
      const rect = el.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const cur = cameraRef.current;
      const factor = Math.exp(-e.deltaY * 0.0014);
      const nextScale = clamp(cur.scale * factor, 0.25, 1.85);
      const ratio = nextScale / cur.scale;
      const nextCam: Camera = {
        scale: nextScale,
        x: cx - (cx - cur.x) * ratio,
        y: cy - (cy - cur.y) * ratio,
      };
      cameraRef.current = nextCam;
      setCamera(nextCam);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [cancelAnim]);

  useEffect(() => {
    if (!highlightedId) return;
    const id = window.setTimeout(() => setHighlightedId(null), 2400);
    return () => window.clearTimeout(id);
  }, [highlightedId]);

  const flyToNode = useCallback(
    (nodeId: string, options?: { openDrawer?: boolean; customScale?: number }) => {
      if (!TREE_NODE_MAP[nodeId]) return;
      const openDrawer = options?.openDrawer ?? true;

      let activeRoot = filteredRoot;
      let activeMap = filteredNodeMap;

      // Auto-widen filter to 'all' if target node is hidden by current priority filter
      if (!activeMap.has(nodeId)) {
        setPriorityFilter('all');
        const rebuilt = buildFilteredTree(TREE_ROOT, skillById, 'all', sortMode);
        activeRoot = rebuilt.filteredRoot;
        activeMap = rebuilt.filteredNodeMap;
        prevFilterRef.current = 'all';
      }

      const targetNode = activeMap.get(nodeId) ?? TREE_NODE_MAP[nodeId];
      const chain = getAncestorChain(nodeId);

      // Build clean accordion expansion along the target's ancestor chain
      const nextExpanded = new Set<string>(['root']);
      for (const anc of chain.slice(0, -1)) {
        nextExpanded.add(anc);
      }
      if (targetNode.level >= 1 && targetNode.children && targetNode.children.length > 0 && chain.length <= 2) {
        nextExpanded.add(targetNode.id);
      }

      setExpandedIds(nextExpanded);
      if (openDrawer) {
        setSelectedNodeId(nodeId);
      }
      setHighlightedId(nodeId);

      const nextLayout = computeLayout(activeRoot, nextExpanded, orientation);
      const pos = nextLayout.nodeMap.get(nodeId);
      if (!pos) return;
      const el = canvasRef.current;
      const rect = el?.getBoundingClientRect();
      const vw = rect?.width && rect.width > 40 ? rect.width : viewport.w;
      const vh = rect?.height && rect.height > 40 ? rect.height : viewport.h;
      const desiredScale =
        options?.customScale ?? clamp(Math.max(cameraRef.current.scale, 0.88), 0.58, 1.05);
      const targetCenterX = pos.x + pos.w / 2;
      const targetCenterY = pos.y + pos.h / 2;
      animateCameraTo({
        scale: desiredScale,
        x: vw / 2 - targetCenterX * desiredScale,
        y: vh / 2 - targetCenterY * desiredScale,
      });
    },
    [
      animateCameraTo,
      filteredNodeMap,
      filteredRoot,
      orientation,
      skillById,
      sortMode,
      viewport.h,
      viewport.w,
    ],
  );

  // Trigger camera fly-to when external parent sends focusRequest
  useEffect(() => {
    if (!focusRequest) return;
    flyToNode(focusRequest.nodeId, { openDrawer: true });
  }, [focusRequest]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-Accordion branch toggle (never opens the drawer!)
  const handleToggleBranch = (nodeId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const opening = !expandedIds.has(nodeId);
    const next = new Set(expandedIds);

    if (opening) {
      // Collapse siblings of nodeId so only the active branch stays expanded!
      const parentId = NODE_PARENT_MAP[nodeId] ?? 'root';
      const parentNode = filteredNodeMap.get(parentId);
      if (parentNode && parentNode.children) {
        for (const sib of parentNode.children) {
          if (sib.id !== nodeId) {
            for (const remId of collectSubtreeIds(sib)) {
              next.delete(remId);
            }
          }
        }
      }
      next.add(nodeId);
    } else {
      const targetNode = filteredNodeMap.get(nodeId);
      if (targetNode) {
        for (const remId of collectSubtreeIds(targetNode)) {
          next.delete(remId);
        }
      } else {
        next.delete(nodeId);
      }
    }

    setExpandedIds(next);

    const nextLayout = computeLayout(filteredRoot, next, orientation);
    const pos = nextLayout.nodeMap.get(nodeId);
    const el = canvasRef.current;
    const rect = el?.getBoundingClientRect();
    const vw = rect?.width || viewport.w;
    const vh = rect?.height || viewport.h;

    if (opening && pos) {
      // Frame the parent + its opened children cleanly without scrambling
      const targetCenterX = orientation === 'horizontal' ? pos.x + pos.w * 1.05 : pos.x + pos.w / 2;
      const targetCenterY = orientation === 'horizontal' ? pos.y + pos.h / 2 : pos.y + pos.h * 0.95;
      const sc = clamp(cameraRef.current.scale, 0.55, 0.95);
      animateCameraTo(
        {
          scale: sc,
          x: vw * (orientation === 'horizontal' ? 0.38 : 0.5) - targetCenterX * sc,
          y: vh * (orientation === 'horizontal' ? 0.48 : 0.35) - targetCenterY * sc,
        },
        320,
      );
    } else {
      fitBoundsIntoViewport(nextLayout, vw, vh, true, 0.98);
    }
  };

  const handleExpandAll = () => {
    const all = new Set(flattenTreeNodes([filteredRoot]).map((n) => n.id));
    setExpandedIds(all);
    const nextLayout = computeLayout(filteredRoot, all, orientation);
    fitBoundsIntoViewport(nextLayout, viewport.w, viewport.h, true, 0.72);
  };

  const handleCollapseToL1 = () => {
    const l1Only = new Set(['root']);
    setExpandedIds(l1Only);
    setSelectedNodeId(null);
    const nextLayout = computeLayout(filteredRoot, l1Only, orientation);
    fitBoundsIntoViewport(nextLayout, viewport.w, viewport.h, true, 0.98);
  };

  const handleSwitchOrientation = (nextOri: Orientation) => {
    if (nextOri === orientation) return;
    setOrientation(nextOri);
    const nextLayout = computeLayout(filteredRoot, expandedIds, nextOri);
    fitBoundsIntoViewport(nextLayout, viewport.w, viewport.h, true, 0.95);
  };

  const handleZoomBy = (factor: number) => {
    const cur = cameraRef.current;
    const cx = viewport.w / 2;
    const cy = viewport.h / 2;
    const nextScale = clamp(cur.scale * factor, 0.25, 1.85);
    const ratio = nextScale / cur.scale;
    animateCameraTo(
      {
        scale: nextScale,
        x: cx - (cx - cur.x) * ratio,
        y: cy - (cy - cur.y) * ratio,
      },
      220,
    );
  };

  // Pointer Pan + Pinch
  const onCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement;
    if (targetEl.closest('[data-canvas-ui="true"]')) return;
    cancelAnim();
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      dragStartRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        camX: cameraRef.current.x,
        camY: cameraRef.current.y,
        moved: false,
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const rect = canvasRef.current?.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0);
      const midY = (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0);
      pinchStartRef.current = { dist, midX, midY, cam: cameraRef.current };
      dragStartRef.current = null;
      setIsDragging(true);
    }
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      const rect = canvasRef.current?.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0);
      const midY = (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0);
      const ps = pinchStartRef.current;
      const nextScale = clamp(ps.cam.scale * (dist / ps.dist), 0.25, 1.85);
      const worldX = (ps.midX - ps.cam.x) / ps.cam.scale;
      const worldY = (ps.midY - ps.cam.y) / ps.cam.scale;
      const nextCam: Camera = {
        scale: nextScale,
        x: midX - worldX * nextScale,
        y: midY - worldY * nextScale,
      };
      cameraRef.current = nextCam;
      setCamera(nextCam);
      return;
    }

    const ds = dragStartRef.current;
    if (ds && ds.pointerId === e.pointerId) {
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      if (!ds.moved && Math.hypot(dx, dy) > 6) {
        ds.moved = true;
        suppressClickRef.current = true;
        setIsDragging(true);
        try {
          canvasRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      if (ds.moved) {
        const nextCam: Camera = {
          scale: cameraRef.current.scale,
          x: ds.camX + dx,
          y: ds.camY + dy,
        };
        cameraRef.current = nextCam;
        setCamera(nextCam);
      }
    }
  };

  const onCanvasPointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (dragStartRef.current?.pointerId === e.pointerId) {
      dragStartRef.current = null;
    }
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setIsDragging(false);
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 40);
    }
  };

  // Search across FULL TREE_NODE_MAP so even filtered items can be searched & jumped to
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const all = flattenTreeNodes([TREE_ROOT]);
    return all
      .filter((n) =>
        [
          n.code,
          n.id,
          n.shortTitle?.ar ?? '',
          n.shortTitle?.en ?? '',
          n.title.ar,
          n.title.en,
          n.subtitle.ar,
          n.subtitle.en,
          n.shortTex ?? '',
          ...n.formulas,
          ...n.skillIds,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 8);
  }, [searchQuery]);

  const lineageFocusId = selectedNodeId ?? 'root';
  const activeChain = useMemo(() => getAncestorChain(lineageFocusId), [lineageFocusId]);
  const activeChainSet = useMemo(() => new Set(activeChain), [activeChain]);
  const selectedNode = selectedNodeId ? (filteredNodeMap.get(selectedNodeId) ?? TREE_NODE_MAP[selectedNodeId] ?? null) : null;

  // Cross-link arcs between selectedNode (or highlightedId) and visible targets
  const crossLinkArcs = useMemo(() => {
    if (!showCrossLinks || !selectedNode || !selectedNode.relatedLinks) return [];
    const fromPos = layout.nodeMap.get(selectedNode.id);
    if (!fromPos) return [];
    const arcs: { id: string; d: string; color: string }[] = [];
    for (const lnk of selectedNode.relatedLinks) {
      const toPos = layout.nodeMap.get(lnk.targetId);
      if (!toPos || toPos.node.id === fromPos.node.id) continue;
      const sx = fromPos.x + fromPos.w / 2;
      const sy = fromPos.y + fromPos.h / 2;
      const tx = toPos.x + toPos.w / 2;
      const ty = toPos.y + toPos.h / 2;
      const mx = (sx + tx) / 2;
      const my = (sy + ty) / 2;
      const dx = tx - sx;
      const dy = ty - sy;
      const dist = Math.hypot(dx, dy) || 1;
      const bulge = Math.min(110, Math.max(40, dist * 0.22));
      const cx = mx - (dy / dist) * bulge;
      const cy = my + (dx / dist) * bulge;
      arcs.push({
        id: `${fromPos.node.id}->${toPos.node.id}`,
        d: `M ${sx} ${sy} Q ${cx} ${cy} ${tx} ${ty}`,
        color: STROKE_HEX[toPos.node.accent].glow,
      });
    }
    return arcs;
  }, [layout.nodeMap, selectedNode, showCrossLinks]);

  const minimapTransform = useMemo(() => {
    const mmW = 156;
    const mmH = 98;
    const pad = 34;
    const bx = layout.bounds.minX - pad;
    const by = layout.bounds.minY - pad;
    const bw = layout.bounds.width + pad * 2;
    const bh = layout.bounds.height + pad * 2;
    const s = Math.min(mmW / bw, mmH / bh);
    const ox = (mmW - bw * s) / 2 - bx * s;
    const oy = (mmH - bh * s) / 2 - by * s;
    return { mmW, mmH, s, ox, oy };
  }, [layout.bounds]);

  const handleMinimapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const worldX = (mx - minimapTransform.ox) / minimapTransform.s;
    const worldY = (my - minimapTransform.oy) / minimapTransform.s;
    const sc = cameraRef.current.scale;
    animateCameraTo(
      {
        scale: sc,
        x: viewport.w / 2 - worldX * sc,
        y: viewport.h / 2 - worldY * sc,
      },
      260,
    );
  };

  const renderHeatBadge = (nodeId: string, meta?: PriorityMeta) => {
    if (!meta || nodeId === 'root') return null;
    if (meta.finalCount >= 5) {
      return (
        <span
          dir="ltr"
          className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-rose-800 dark:bg-rose-950/70 dark:text-rose-300"
        >
          <Flame className="h-2.5 w-2.5" />
          {meta.finalCount}
        </span>
      );
    }
    if (meta.finalCount >= 2) {
      return (
        <span
          dir="ltr"
          className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
        >
          ★ {meta.finalCount}
        </span>
      );
    }
    if (meta.finalCount === 1) {
      return (
        <span
          dir="ltr"
          className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
        >
          1×
        </span>
      );
    }
    return (
      <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        {tr.midtermBadge}
      </span>
    );
  };

  const shellBoxCls = isFullscreen
    ? 'fixed inset-0 z-50 flex flex-col overflow-hidden bg-white dark:bg-slate-900'
    : 'flex flex-col w-full min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900';

  const canvasBoxCls = isFullscreen
    ? 'relative flex-1 min-w-0 overflow-hidden select-none touch-none tree-canvas-grid'
    : 'relative w-full h-[calc(100vh-225px)] min-h-[520px] max-h-[780px] overflow-hidden select-none touch-none tree-canvas-grid';

  return (
    <>
      <div className={shellBoxCls}>
        {/* Single Unified Controls Header (Filter + Sort + Search + Layout + Tools) */}
        <div
          data-canvas-ui="true"
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/95 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/95"
        >
          {/* Left cluster: Final-Exam Priority Filter + Sort + Visible Count */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div
              role="group"
              aria-label={tr.filterLabel}
              className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {(
                [
                  ['high', tr.filterHigh],
                  ['repeat', tr.filterRepeat],
                  ['any_final', tr.filterAnyFinal],
                  ['all', tr.filterAll],
                ] as const
              ).map(([fKey, fLabel]) => {
                const active = priorityFilter === fKey;
                return (
                  <button
                    key={fKey}
                    type="button"
                    data-priority-filter={fKey}
                    onClick={() => setPriorityFilter(fKey)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                      active
                        ? 'bg-teal-800 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {fLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-sort-toggle="true"
              onClick={() => setSortMode((m) => (m === 'priority' ? 'standard' : 'priority'))}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold shadow-sm transition ${
                sortMode === 'priority'
                  ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200'
                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>{sortMode === 'priority' ? tr.sortPriority : tr.sortStandard}</span>
            </button>

            <span
              data-visible-count="true"
              className="hidden sm:inline-flex items-center rounded-lg bg-slate-200/70 px-2 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              {visibleLeafCount} {tr.visibleIdeasLabel}
            </span>
          </div>

          {/* Right cluster: Search + Orientation + Expand/Collapse + CrossLinks + Lookalikes + Fullscreen */}
          <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto">
            <div className="relative flex-1 min-w-[150px] sm:w-48 lg:flex-initial">
              <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr.searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 ps-8 pe-7 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute end-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {searchFocused && searchResults.length > 0 && (
                <div className="absolute start-0 right-0 z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  {searchResults.map((resNode) => (
                    <button
                      key={resNode.id}
                      type="button"
                      onMouseDown={(ev) => ev.preventDefault()}
                      onClick={() => {
                        setSearchQuery('');
                        setSearchFocused(false);
                        flyToNode(resNode.id, { openDrawer: true });
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-xs hover:bg-teal-50 dark:hover:bg-teal-950/40"
                    >
                      <span
                        dir="ltr"
                        className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${NODE_STYLE[resNode.accent].badge}`}
                      >
                        {resNode.code}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-semibold text-slate-800 dark:text-slate-100">
                        <MathText text={pickText(resNode.shortTitle ?? resNode.title)} />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => handleSwitchOrientation('horizontal')}
                title={tr.layoutHorizontal}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  orientation === 'horizontal'
                    ? 'bg-teal-800 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleSwitchOrientation('vertical')}
                title={tr.layoutVertical}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  orientation === 'vertical'
                    ? 'bg-teal-800 text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <ArrowDownUp className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleExpandAll}
              title={tr.expandAll}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-bold text-slate-700 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ChevronsUpDown className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleCollapseToL1}
              title={tr.collapseToL1}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-bold text-slate-700 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ChevronsDownUp className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setShowCrossLinks((v) => !v)}
              title={tr.crossLinks}
              className={`inline-flex items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-bold shadow-sm transition ${
                showCrossLinks
                  ? 'border-teal-500 bg-teal-50 text-teal-900 dark:border-teal-600 dark:bg-teal-950/60 dark:text-teal-200'
                  : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
            </button>

            {!isFullscreen && (
              <button
                type="button"
                onClick={onToggleLookalikes}
                title={showLookalikes ? tr.hideLookalikes : tr.showLookalikes}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold shadow-sm transition ${
                  showLookalikes
                    ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">{tr.showLookalikes}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? tr.exitFullscreen : tr.fullscreen}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-bold text-slate-700 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Full-Width Interactive Canvas Stage */}
        <div
          ref={canvasRef}
          data-tree-canvas="true"
          dir="ltr"
          onPointerDown={onCanvasPointerDown}
          onPointerMove={onCanvasPointerMove}
          onPointerUp={onCanvasPointerUpOrCancel}
          onPointerCancel={onCanvasPointerUpOrCancel}
          className={`${canvasBoxCls} ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        >
          <div
            data-tree-stage="true"
            style={{
              transform: `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.scale})`,
              transformOrigin: '0 0',
            }}
            className="absolute top-0 left-0 will-change-transform"
          >
            {/* SVG Edges & Cross-Links */}
            <svg
              width="1"
              height="1"
              className="pointer-events-none absolute top-0 left-0 overflow-visible"
            >
              <defs>
                <marker
                  id="crosslink-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#14b8a6" opacity="0.85" />
                </marker>
              </defs>

              {layout.edges.map((e) => {
                const onPath =
                  selectedNodeId !== null &&
                  activeChainSet.has(e.sourceId) &&
                  activeChainSet.has(e.targetId);
                const color = STROKE_HEX[e.accent];
                const d =
                  orientation === 'horizontal'
                    ? `M ${e.x1} ${e.y1} C ${(e.x1 + e.x2) / 2} ${e.y1}, ${(e.x1 + e.x2) / 2} ${e.y2}, ${e.x2} ${e.y2}`
                    : `M ${e.x1} ${e.y1} C ${e.x1} ${(e.y1 + e.y2) / 2}, ${e.x2} ${(e.y1 + e.y2) / 2}, ${e.x2} ${e.y2}`;
                const dimUnfocused = selectedNodeId !== null && selectedNodeId !== 'root' && !onPath;
                return (
                  <g key={`${e.sourceId}->${e.targetId}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke={onPath ? color.glow : color.stroke}
                      strokeWidth={onPath ? 3.5 : 2}
                      strokeOpacity={dimUnfocused ? 0.35 : onPath ? 0.95 : 0.72}
                      strokeLinecap="round"
                    />
                    {onPath && (
                      <path
                        d={d}
                        fill="none"
                        stroke="#ffffff"
                        strokeOpacity="0.65"
                        strokeWidth="2"
                        className="tree-edge-flow"
                      />
                    )}
                  </g>
                );
              })}

              {crossLinkArcs.map((arc) => (
                <path
                  key={arc.id}
                  d={arc.d}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth="2"
                  strokeDasharray="6 5"
                  strokeOpacity="0.85"
                  markerEnd="url(#crosslink-arrow)"
                />
              ))}
            </svg>

            {/* Minimalist Node Cards */}
            {layout.nodes.map((pos) => {
              const { node } = pos;
              const isRoot = node.id === 'root';
              const isSelected = selectedNodeId === node.id;
              const onLineage = selectedNodeId !== null && activeChainSet.has(node.id);
              const isHighlighted = highlightedId === node.id;
              const hasChildren = Boolean(node.children && node.children.length > 0);
              const isExpanded = expandedIds.has(node.id);
              const st = NODE_STYLE[node.accent];
              const meta = metaMap.get(node.id);

              const cardCls = isRoot
                ? 'border-teal-600 bg-gradient-to-br from-teal-800 via-teal-900 to-slate-900 text-white shadow-xl'
                : `bg-white/95 text-slate-900 shadow-sm dark:bg-slate-900/95 dark:text-slate-100 ${
                    isSelected ? st.activeRing : st.cardBorder
                  }`;

              const togglePosCls =
                orientation === 'horizontal'
                  ? '-right-3.5 top-1/2 -translate-y-1/2'
                  : 'left-1/2 -bottom-3.5 -translate-x-1/2';

              return (
                <div
                  key={node.id}
                  id={`graph-node-${node.id}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (suppressClickRef.current) return;
                    setSelectedNodeId(node.id);
                  }}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      setSelectedNodeId(node.id);
                    }
                  }}
                  style={{
                    left: pos.x,
                    top: pos.y,
                    width: pos.w,
                    height: pos.h,
                  }}
                  className={`absolute rounded-2xl border p-2 text-start cursor-pointer ${
                    isDragging
                      ? 'transition-none'
                      : 'transition-[left,top,box-shadow,opacity] duration-300 ease-out'
                  } ${cardCls} ${
                    isHighlighted ? 'ring-4 ring-teal-400 dark:ring-teal-400' : ''
                  } ${
                    selectedNodeId !== null && selectedNodeId !== 'root' && !onLineage && !isRoot
                      ? 'opacity-75 hover:opacity-100'
                      : ''
                  }`}
                >
                  <div
                    dir={lang === 'ar' ? 'rtl' : 'ltr'}
                    className="flex h-full flex-col justify-between gap-1"
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex min-w-0 flex-1 items-center gap-1.5">
                        <span
                          dir="ltr"
                          className={`flex h-5 min-w-[22px] shrink-0 items-center justify-center rounded-md px-1 font-mono text-[10px] font-extrabold ${
                            isRoot
                              ? 'bg-white/20 text-amber-200 ring-1 ring-white/30'
                              : st.badge
                          }`}
                        >
                          {node.code}
                        </span>
                        <span
                          className={`truncate text-[11.5px] font-bold ${
                            isRoot ? 'text-white' : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          <MathText text={pickText(node.shortTitle ?? node.title)} />
                        </span>
                      </div>
                      {renderHeatBadge(node.id, meta)}
                    </div>

                    {node.shortTex && (
                      <div
                        dir="ltr"
                        className={`math-ltr w-full overflow-hidden text-ellipsis whitespace-nowrap rounded-lg border px-2 py-0.5 text-center text-[11px] font-semibold ${
                          isRoot ? 'border-white/20 bg-white/10 text-teal-50' : st.texChip
                        }`}
                      >
                        <MathText text={`$${node.shortTex}$`} />
                      </div>
                    )}
                  </div>

                  {/* Branch Expand/Collapse Button (+N / -) */}
                  {hasChildren && (
                    <button
                      type="button"
                      data-branch-toggle={node.id}
                      data-canvas-ui="true"
                      aria-label={isExpanded ? `Collapse ${node.id}` : `Expand ${node.id}`}
                      onClick={(ev) => handleToggleBranch(node.id, ev)}
                      className={`absolute z-10 flex h-7 min-w-[28px] items-center justify-center gap-0.5 rounded-full border border-white px-1.5 text-[11px] font-extrabold shadow-md transition hover:scale-110 dark:border-slate-900 ${
                        isExpanded
                          ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                          : st.badge
                      } ${togglePosCls}`}
                    >
                      {isExpanded ? (
                        <Minus className="h-3.5 w-3.5" />
                      ) : (
                        <>
                          <Plus className="h-3 w-3" />
                          <span>{node.children!.length}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Camera Dock + Subtle Hint + Live Mini-Map */}
          <div
            data-canvas-ui="true"
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-20 flex items-end justify-between gap-2 sm:inset-x-3.5 sm:bottom-3.5"
          >
            <div className="pointer-events-auto flex flex-col gap-1.5">
              <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/95 p-1 shadow-md backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
                <button
                  type="button"
                  onClick={() => handleZoomBy(1.22)}
                  aria-label="Zoom in"
                  className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <span
                  dir="ltr"
                  className="min-w-[44px] text-center font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200"
                >
                  {Math.round(camera.scale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => handleZoomBy(1 / 1.22)}
                  aria-label="Zoom out"
                  className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <div className="h-4 w-px bg-slate-200 dark:bg-slate-700" />
                <button
                  type="button"
                  onClick={() => fitBoundsIntoViewport(layout, viewport.w, viewport.h, true, 0.98)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Scan className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tr.fitView}</span>
                </button>
                <button
                  type="button"
                  onClick={() => flyToNode('root', { openDrawer: false, customScale: 0.85 })}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-teal-800 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-950/50"
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tr.centerRoot}</span>
                </button>
              </div>
              <div className="hidden rounded-lg bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 shadow-sm backdrop-blur dark:bg-slate-900/85 dark:text-slate-300 md:inline-block">
                {tr.tapNodeHint} · {tr.dragHint}
              </div>
            </div>

            {/* Live SVG Mini-Map */}
            <div className="pointer-events-auto hidden overflow-hidden rounded-xl border border-slate-200/90 bg-white/90 shadow-md backdrop-blur dark:border-slate-700 dark:bg-slate-900/90 sm:block">
              <svg
                width={minimapTransform.mmW}
                height={minimapTransform.mmH}
                onClick={handleMinimapClick}
                className="block cursor-pointer"
              >
                {layout.edges.map((e) => (
                  <line
                    key={`mm-${e.sourceId}-${e.targetId}`}
                    x1={e.x1 * minimapTransform.s + minimapTransform.ox}
                    y1={e.y1 * minimapTransform.s + minimapTransform.oy}
                    x2={e.x2 * minimapTransform.s + minimapTransform.ox}
                    y2={e.y2 * minimapTransform.s + minimapTransform.oy}
                    stroke={STROKE_HEX[e.accent].stroke}
                    strokeOpacity="0.45"
                    strokeWidth="1"
                  />
                ))}
                {layout.nodes.map((p) => {
                  const active = p.node.id === selectedNodeId;
                  return (
                    <rect
                      key={`mm-n-${p.node.id}`}
                      x={p.x * minimapTransform.s + minimapTransform.ox}
                      y={p.y * minimapTransform.s + minimapTransform.oy}
                      width={Math.max(4, p.w * minimapTransform.s)}
                      height={Math.max(3, p.h * minimapTransform.s)}
                      rx="1.5"
                      fill={active ? '#0f766e' : STROKE_HEX[p.node.accent].glow}
                      fillOpacity={active ? 1 : 0.7}
                    />
                  );
                })}
                <rect
                  x={(-camera.x / camera.scale) * minimapTransform.s + minimapTransform.ox}
                  y={(-camera.y / camera.scale) * minimapTransform.s + minimapTransform.oy}
                  width={Math.max(8, (viewport.w / camera.scale) * minimapTransform.s)}
                  height={Math.max(8, (viewport.h / camera.scale) * minimapTransform.s)}
                  fill="#14b8a6"
                  fillOpacity="0.12"
                  stroke="#0f766e"
                  strokeWidth="1.2"
                  rx="2"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* ON-DEMAND SLIDE-OVER INSPECTOR DRAWER (Only opens on node click) */}
      {/* ================================================================ */}
      {selectedNode && (
        <div className="fixed inset-0 z-50 flex justify-end" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
          <div
            data-inspector-backdrop="true"
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
            onClick={() => setSelectedNodeId(null)}
          />
          <aside
            id="tree-inspector"
            role="dialog"
            aria-modal="true"
            className="relative z-10 flex h-full w-full max-w-md flex-col overflow-y-auto border-s border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-5"
          >
            <div className="mb-3 space-y-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-300">
                  <Sparkles className="h-4 w-4" />
                  <span>{tr.inspectorTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(null)}
                  aria-label="Close inspector"
                  className="rounded-lg border border-slate-200 p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Lineage Breadcrumb */}
              <div className="flex flex-wrap items-center gap-1">
                {activeChain.map((ancId, idx) => {
                  const anc = filteredNodeMap.get(ancId) ?? TREE_NODE_MAP[ancId];
                  if (!anc) return null;
                  const isLast = idx === activeChain.length - 1;
                  return (
                    <React.Fragment key={ancId}>
                      {idx > 0 && (
                        <ChevronRight className="h-3 w-3 shrink-0 text-slate-400 rtl:rotate-180" />
                      )}
                      <button
                        type="button"
                        onClick={() => flyToNode(ancId, { openDrawer: true })}
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold transition ${
                          isLast
                            ? NODE_STYLE[anc.accent].badge
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {anc.code}
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  <MathText text={pickText(selectedNode.title)} />
                </h2>
                {renderHeatBadge(selectedNode.id, metaMap.get(selectedNode.id))}
              </div>

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <MathText text={pickText(selectedNode.subtitle)} />
              </p>

              {selectedNode.children && selectedNode.children.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleToggleBranch(selectedNode.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-teal-500 hover:bg-teal-50/50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <GitBranch className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
                  <span>
                    {expandedIds.has(selectedNode.id) ? tr.collapseAll : tr.expandAll} (
                    {selectedNode.children.length})
                  </span>
                </button>
              )}
            </div>

            {renderNodeDetails(selectedNode, (targetId) =>
              flyToNode(targetId, { openDrawer: true }),
            )}
          </aside>
        </div>
      )}
    </>
  );
};
