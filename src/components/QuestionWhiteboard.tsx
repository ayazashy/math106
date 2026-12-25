import React, { useCallback, useEffect, useRef, useState } from 'react';
import { getStroke } from 'perfect-freehand';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Eraser,
  Highlighter,
  Maximize2,
  Minimize2,
  Minus,
  PenTool,
  Plus,
  Redo2,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { getText } from '../i18n';
import type { Lang, ThemeMode } from '../types';
import {
  loadBoard,
  loadWhiteboardPrefs,
  saveBoard,
  saveWhiteboardPrefs,
  type StrokePoint,
  type WhiteboardBg,
  type WhiteboardColorKey,
  type WhiteboardStroke,
  type WhiteboardTool,
} from '../utils/whiteboardStore';

interface QuestionWhiteboardProps {
  questionId: string;
  lang: Lang;
  theme: ThemeMode;
  titleLabel?: string;
  promptPreview?: React.ReactNode;
  defaultHeight?: number;
  onClose?: () => void;
}

const COLOR_KEYS: WhiteboardColorKey[] = ['ink', 'blue', 'red', 'green', 'amber', 'violet'];
const COLOR_HEX: Record<ThemeMode, Record<WhiteboardColorKey, string>> = {
  light: {
    ink: '#0F172A',
    blue: '#1D4ED8',
    red: '#DC2626',
    green: '#059669',
    amber: '#D97706',
    violet: '#7C3AED',
  },
  dark: {
    ink: '#F1F5F9',
    blue: '#60A5FA',
    red: '#F87171',
    green: '#34D399',
    amber: '#FBBF24',
    violet: '#A78BFA',
  },
};

const SIZE_PRESETS = [
  { key: 'thin' as const, value: 2.5, dot: 5 },
  { key: 'med' as const, value: 4, dot: 8 },
  { key: 'thick' as const, value: 7, dot: 12 },
];

const MAX_UNDO = 80;
const MAX_HEIGHT = 2000;
const HEIGHT_STEP = 260;

function makeStrokeId(): string {
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function getSvgPathPoints(outline: number[][]): Path2D | null {
  const len = outline.length;
  if (len < 2) return null;
  const path = new Path2D();
  if (len < 4) {
    path.moveTo(outline[0][0], outline[0][1]);
    for (let i = 1; i < len; i++) path.lineTo(outline[i][0], outline[i][1]);
    path.closePath();
    return path;
  }
  path.moveTo(outline[0][0], outline[0][1]);
  for (let i = 1; i < len - 1; i++) {
    const midX = (outline[i][0] + outline[i + 1][0]) / 2;
    const midY = (outline[i][1] + outline[i + 1][1]) / 2;
    path.quadraticCurveTo(outline[i][0], outline[i][1], midX, midY);
  }
  path.quadraticCurveTo(
    outline[len - 1][0],
    outline[len - 1][1],
    outline[0][0],
    outline[0][1],
  );
  path.closePath();
  return path;
}

function drawSingleStroke(
  ctx: CanvasRenderingContext2D,
  stroke: WhiteboardStroke,
  theme: ThemeMode,
) {
  const pts = stroke.points;
  if (!pts.length) return;
  const color = COLOR_HEX[theme][stroke.color] || COLOR_HEX[theme].ink;

  ctx.save();
  if (stroke.tool === 'line') {
    const a = pts[0];
    const b = pts[pts.length - 1];
    ctx.strokeStyle = color;
    ctx.lineWidth = stroke.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (stroke.tool === 'highlighter') {
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = color;
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0][0], pts[0][1], stroke.size * 2.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    const outline = getStroke(pts, {
      size: stroke.size * 4.5,
      thinning: 0,
      smoothing: 0.6,
      streamline: 0.5,
      simulatePressure: false,
    });
    const path = getSvgPathPoints(outline);
    if (path) ctx.fill(path);
    ctx.restore();
    return;
  }

  // Pen stroke
  ctx.fillStyle = color;
  if (pts.length === 1) {
    const p = pts[0][2] > 0 ? pts[0][2] : 0.5;
    const r = Math.max(1.2, stroke.size * 0.7 * (0.6 + p * 0.8));
    ctx.beginPath();
    ctx.arc(pts[0][0], pts[0][1], r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const outline = getStroke(pts, {
    size: stroke.size * 1.4,
    thinning: 0.45,
    smoothing: 0.5,
    streamline: 0.45,
    simulatePressure: !stroke.isPenInput,
  });
  const path = getSvgPathPoints(outline);
  if (path) ctx.fill(path);
  ctx.restore();
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  logicalW: number,
  logicalH: number,
  bg: WhiteboardBg,
  theme: ThemeMode,
) {
  ctx.fillStyle = theme === 'dark' ? '#0F172A' : '#FFFFFF';
  ctx.fillRect(0, 0, logicalW, logicalH);

  if (bg === 'blank') return;

  if (bg === 'dots') {
    const step = 20;
    ctx.fillStyle = theme === 'dark' ? 'rgba(148, 163, 184, 0.22)' : 'rgba(100, 116, 139, 0.28)';
    for (let y = step; y < logicalH; y += step) {
      for (let x = step; x < logicalW; x += step) {
        ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
      }
    }
    return;
  }

  // Grid
  const step = 24;
  ctx.strokeStyle = theme === 'dark' ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.28)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  for (let x = step; x < logicalW; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, logicalH);
  }
  for (let y = step; y < logicalH; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(logicalW, y);
  }
  ctx.stroke();
}

function distPointToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function hitTestStroke(
  stroke: WhiteboardStroke,
  x: number,
  y: number,
  fitScale: number,
): boolean {
  const pts = stroke.points;
  if (!pts.length) return false;
  const baseRadius = stroke.tool === 'highlighter' ? stroke.size * 2.5 : Math.max(stroke.size * 1.5, 8);
  const tol = Math.max(12, baseRadius) / Math.max(fitScale, 0.25);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  if (x < minX - tol || x > maxX + tol || y < minY - tol || y > maxY + tol) return false;

  if (stroke.tool === 'line') {
    const a = pts[0];
    const b = pts[pts.length - 1];
    return distPointToSegment(x, y, a[0], a[1], b[0], b[1]) <= tol;
  }

  if (pts.length === 1) {
    return Math.hypot(x - pts[0][0], y - pts[0][1]) <= tol;
  }

  for (let i = 1; i < pts.length; i++) {
    if (distPointToSegment(x, y, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) <= tol) {
      return true;
    }
  }
  return false;
}

function snapLinePoint(
  start: StrokePoint,
  endX: number,
  endY: number,
  pressure: number,
): StrokePoint {
  const dx = endX - start[0];
  const dy = endY - start[1];
  const len = Math.hypot(dx, dy);
  if (len < 1) return [endX, endY, pressure];
  const angle = Math.atan2(dy, dx);
  const snapStep = Math.PI / 12; // 15 deg
  const snapped = Math.round(angle / snapStep) * snapStep;
  return [start[0] + len * Math.cos(snapped), start[1] + len * Math.sin(snapped), pressure];
}

export const QuestionWhiteboard: React.FC<QuestionWhiteboardProps> = ({
  questionId,
  lang,
  theme,
  titleLabel,
  promptPreview,
  defaultHeight = 360,
  onClose,
}) => {
  const wb = getText(lang).whiteboard;
  const isEn = lang === 'en';
  const dir: 'ltr' | 'rtl' = isEn ? 'ltr' : 'rtl';

  const initialPrefs = useRef(loadWhiteboardPrefs()).current;
  const [tool, setTool] = useState<WhiteboardTool>('pen');
  const [color, setColor] = useState<WhiteboardColorKey>(initialPrefs.color);
  const [size, setSize] = useState<number>(initialPrefs.size);
  const [bg, setBg] = useState<WhiteboardBg>(initialPrefs.bg);
  const [penOnly, setPenOnly] = useState<boolean>(initialPrefs.penOnly);
  const [canvasHeight, setCanvasHeight] = useState<number>(defaultHeight);
  const [fullscreen, setFullscreen] = useState<boolean>(false);
  const [showPrompt, setShowPrompt] = useState<boolean>(true);
  const [confirmClear, setConfirmClear] = useState<boolean>(false);
  const [strokeCount, setStrokeCount] = useState<number>(0);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [canRedo, setCanRedo] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [loadedId, setLoadedId] = useState<string>('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasBoxRef = useRef<HTMLDivElement | null>(null);
  const strokesRef = useRef<WhiteboardStroke[]>([]);
  const activeStrokeRef = useRef<WhiteboardStroke | null>(null);
  const undoStackRef = useRef<WhiteboardStroke[][]>([]);
  const redoStackRef = useRef<WhiteboardStroke[][]>([]);
  const eraseSnapshotRef = useRef<WhiteboardStroke[] | null>(null);
  const erasedDuringDragRef = useRef<boolean>(false);
  const activePointerIdRef = useRef<number | null>(null);
  const tempEraserRef = useRef<boolean>(false);
  const lastPenTsRef = useRef<number>(-10000);
  const fitScaleRef = useRef<number>(1);
  const cssSizeRef = useRef<{ w: number; h: number }>({ w: 640, h: defaultHeight });
  const rafRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const clearTimerRef = useRef<number | null>(null);
  const currentQIdRef = useRef<string>(questionId);
  const canvasHeightRef = useRef<number>(defaultHeight);
  const bgRef = useRef<WhiteboardBg>(initialPrefs.bg);
  const themeRef = useRef<ThemeMode>(theme);
  const dirtyRef = useRef<boolean>(false);
  const toolRef = useRef<WhiteboardTool>(tool);
  const colorRef = useRef<WhiteboardColorKey>(color);
  const sizeRef = useRef<number>(size);
  const penOnlyRef = useRef<boolean>(penOnly);

  toolRef.current = tool;
  colorRef.current = color;
  sizeRef.current = size;
  penOnlyRef.current = penOnly;
  bgRef.current = bg;
  themeRef.current = theme;
  canvasHeightRef.current = canvasHeight;

  useEffect(() => {
    saveWhiteboardPrefs({ color, size, bg, penOnly });
  }, [color, size, bg, penOnly]);

  const syncUiCounts = useCallback(() => {
    setStrokeCount(strokesRef.current.length);
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
  }, []);

  const renderNow = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cssW = Math.max(1, canvas.clientWidth || cssSizeRef.current.w);
    const cssH = Math.max(1, canvasHeightRef.current);
    const dpr = Math.min(window.devicePixelRatio || 1, 3);

    // Freeze fitScale while actively drawing so the coordinate frame stays locked under the pen.
    if (activePointerIdRef.current === null) {
      let maxStrokeX = 0;
      for (const s of strokesRef.current) {
        for (const p of s.points) {
          if (p[0] > maxStrokeX) maxStrokeX = p[0];
        }
      }
      fitScaleRef.current = maxStrokeX > cssW + 1 ? cssW / maxStrokeX : 1;
    }
    const fitScale = fitScaleRef.current;

    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBackground(ctx, cssW, cssH, bgRef.current, themeRef.current);

    ctx.setTransform(dpr * fitScale, 0, 0, dpr * fitScale, 0, 0);
    for (const s of strokesRef.current) {
      drawSingleStroke(ctx, s, themeRef.current);
    }
    const active = activeStrokeRef.current;
    if (active) {
      drawSingleStroke(ctx, active, themeRef.current);
    }
  }, []);

  const scheduleRender = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      renderNow();
    });
  }, [renderNow]);

  const flushSave = useCallback((qid?: string) => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    if (!dirtyRef.current && !qid) return;
    const targetId = qid ?? currentQIdRef.current;
    if (!targetId) return;
    dirtyRef.current = false;
    const snapshot = strokesRef.current;
    const h = canvasHeightRef.current;
    setSaveStatus('saving');
    saveBoard({
      questionId: targetId,
      version: 1,
      updatedAt: new Date().toISOString(),
      canvasHeight: h,
      strokes: snapshot,
    }).then(() => {
      if (currentQIdRef.current === targetId) {
        setSaveStatus(snapshot.length > 0 ? 'saved' : 'idle');
      }
    });
  }, []);

  const queueSave = useCallback(
    (immediate = false) => {
      dirtyRef.current = true;
      setSaveStatus('saving');
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (immediate) {
        flushSave(currentQIdRef.current);
      } else {
        saveTimerRef.current = window.setTimeout(() => {
          saveTimerRef.current = null;
          flushSave(currentQIdRef.current);
        }, 180);
      }
    },
    [flushSave],
  );

  // Load board on questionId change (flushing previous board first)
  useEffect(() => {
    const prevId = currentQIdRef.current;
    if (prevId && prevId !== questionId && dirtyRef.current) {
      flushSave(prevId);
    }
    currentQIdRef.current = questionId;
    activeStrokeRef.current = null;
    activePointerIdRef.current = null;
    eraseSnapshotRef.current = null;
    erasedDuringDragRef.current = false;
    undoStackRef.current = [];
    redoStackRef.current = [];
    dirtyRef.current = false;
    setConfirmClear(false);

    let alive = true;
    loadBoard(questionId).then((doc) => {
      if (!alive || currentQIdRef.current !== questionId) return;
      strokesRef.current = doc?.strokes
        ? doc.strokes.map((s) => ({
            ...s,
            points: s.points.map((p) => [...p] as StrokePoint),
          }))
        : [];
      const loadedH =
        doc?.canvasHeight && doc.canvasHeight >= defaultHeight
          ? Math.min(MAX_HEIGHT, doc.canvasHeight)
          : defaultHeight;
      canvasHeightRef.current = loadedH;
      setCanvasHeight(loadedH);
      setSaveStatus(strokesRef.current.length > 0 ? 'saved' : 'idle');
      setLoadedId(questionId);
      syncUiCounts();
      renderNow();
    });

    return () => {
      alive = false;
    };
  }, [questionId, defaultHeight, flushSave, renderNow, syncUiCounts]);

  // Flush on pagehide / visibilitychange / unmount
  useEffect(() => {
    const onHide = () => {
      if (dirtyRef.current) flushSave(currentQIdRef.current);
    };
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onHide);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
      if (dirtyRef.current) {
        flushSave(currentQIdRef.current);
      }
    };
  }, [flushSave]);

  useEffect(() => {
    renderNow();
  }, [theme, bg, canvasHeight, fullscreen, loadedId, renderNow]);

  useEffect(() => {
    const el = canvasBoxRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) {
        cssSizeRef.current = { w, h: canvasHeightRef.current };
        renderNow();
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fullscreen, renderNow]);

  useEffect(() => {
    if (!fullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [fullscreen]);

  const pushUndo = useCallback((snapshot: WhiteboardStroke[]) => {
    undoStackRef.current.push(snapshot);
    if (undoStackRef.current.length > MAX_UNDO) {
      undoStackRef.current.shift();
    }
    redoStackRef.current = [];
  }, []);

  const handleUndo = useCallback(() => {
    if (undoStackRef.current.length === 0) return;
    redoStackRef.current.push([...strokesRef.current]);
    strokesRef.current = undoStackRef.current.pop()!;
    syncUiCounts();
    renderNow();
    queueSave(true);
  }, [queueSave, renderNow, syncUiCounts]);

  const handleRedo = useCallback(() => {
    if (redoStackRef.current.length === 0) return;
    undoStackRef.current.push([...strokesRef.current]);
    strokesRef.current = redoStackRef.current.pop()!;
    syncUiCounts();
    renderNow();
    queueSave(true);
  }, [queueSave, renderNow, syncUiCounts]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape' && fullscreen) {
        e.preventDefault();
        setFullscreen(false);
        return;
      }
      if (e.ctrlKey || e.metaKey) {
        const k = e.key.toLowerCase();
        if (k === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if ((k === 'z' && e.shiftKey) || k === 'y') {
          e.preventDefault();
          handleRedo();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen, handleUndo, handleRedo]);

  const getLogicalPoint = (
    clientX: number,
    clientY: number,
    pressure: number,
    isPen: boolean,
  ): StrokePoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const rawX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const rawY = Math.max(0, Math.min(rect.height, clientY - rect.top));
    const scale = fitScaleRef.current || 1;
    const x = rawX / scale;
    const y = rawY / scale;
    const p = isPen && pressure > 0 ? pressure : 0.5;
    return [x, y, p];
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 5) return;

    const isPen = e.pointerType === 'pen';
    if (isPen) {
      lastPenTsRef.current = performance.now();
    } else if (e.pointerType === 'touch') {
      if (penOnlyRef.current || performance.now() - lastPenTsRef.current < 1000) {
        return;
      }
    }

    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events that lack capture support
    }

    const pt = getLogicalPoint(e.clientX, e.clientY, e.pressure, isPen);
    if (!pt) return;

    const isHardwareEraser = e.button === 5 || (e.buttons & 32) !== 0;
    const useEraser = isHardwareEraser || toolRef.current === 'eraser';
    tempEraserRef.current = isHardwareEraser;

    if (useEraser) {
      eraseSnapshotRef.current = [...strokesRef.current];
      erasedDuringDragRef.current = false;
      const remaining = strokesRef.current.filter(
        (s) => !hitTestStroke(s, pt[0], pt[1], fitScaleRef.current),
      );
      if (remaining.length !== strokesRef.current.length) {
        strokesRef.current = remaining;
        erasedDuringDragRef.current = true;
        scheduleRender();
      }
      return;
    }

    activeStrokeRef.current = {
      id: makeStrokeId(),
      tool: toolRef.current === 'eraser' ? 'pen' : toolRef.current,
      color: colorRef.current,
      size: sizeRef.current,
      points: [pt],
      isPenInput: isPen,
    };
    scheduleRender();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const isPen = e.pointerType === 'pen';
    if (isPen) lastPenTsRef.current = performance.now();

    const native = e.nativeEvent as PointerEvent;
    const coalesced =
      typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : [];
    const events = coalesced.length > 0 ? coalesced : [native];

    const useEraser = tempEraserRef.current || toolRef.current === 'eraser';
    if (useEraser) {
      let changed = false;
      for (const ev of events) {
        const pt = getLogicalPoint(ev.clientX, ev.clientY, ev.pressure, isPen);
        if (!pt) continue;
        const remaining = strokesRef.current.filter(
          (s) => !hitTestStroke(s, pt[0], pt[1], fitScaleRef.current),
        );
        if (remaining.length !== strokesRef.current.length) {
          strokesRef.current = remaining;
          erasedDuringDragRef.current = true;
          changed = true;
        }
      }
      if (changed) scheduleRender();
      return;
    }

    const active = activeStrokeRef.current;
    if (!active) return;

    if (active.tool === 'line') {
      const last = events[events.length - 1];
      const pt = getLogicalPoint(last.clientX, last.clientY, last.pressure, isPen);
      if (!pt) return;
      const endPt = e.shiftKey ? snapLinePoint(active.points[0], pt[0], pt[1], pt[2]) : pt;
      active.points = [active.points[0], endPt];
      scheduleRender();
      return;
    }

    for (const ev of events) {
      const pt = getLogicalPoint(ev.clientX, ev.clientY, ev.pressure, isPen);
      if (!pt) continue;
      const prev = active.points[active.points.length - 1];
      if (!prev || Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) >= 0.75) {
        active.points.push(pt);
      }
    }
    scheduleRender();
  };

  const finishPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore already released capture
    }
    activePointerIdRef.current = null;

    const wasEraser = tempEraserRef.current || toolRef.current === 'eraser';
    tempEraserRef.current = false;

    if (wasEraser) {
      if (erasedDuringDragRef.current && eraseSnapshotRef.current) {
        pushUndo(eraseSnapshotRef.current);
        syncUiCounts();
        queueSave(true);
      }
      eraseSnapshotRef.current = null;
      erasedDuringDragRef.current = false;
      renderNow();
      return;
    }

    const active = activeStrokeRef.current;
    activeStrokeRef.current = null;
    if (active && active.points.length > 0) {
      pushUndo([...strokesRef.current]);
      strokesRef.current = [...strokesRef.current, active];
      syncUiCounts();
      renderNow();
      queueSave(false);
    }
  };

  const handleClearClick = () => {
    if (strokesRef.current.length === 0) return;
    if (!confirmClear) {
      setConfirmClear(true);
      if (clearTimerRef.current !== null) window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = window.setTimeout(() => setConfirmClear(false), 3000);
      return;
    }
    if (clearTimerRef.current !== null) {
      window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }
    setConfirmClear(false);
    pushUndo([...strokesRef.current]);
    strokesRef.current = [];
    syncUiCounts();
    renderNow();
    queueSave(true);
  };

  const handleExpand = () => {
    const nextH = Math.min(MAX_HEIGHT, canvasHeightRef.current + HEIGHT_STEP);
    if (nextH === canvasHeightRef.current) return;
    canvasHeightRef.current = nextH;
    setCanvasHeight(nextH);
    queueSave(true);
  };

  const handleExportPng = () => {
    renderNow();
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `math106-${questionId}.png`;
      a.click();
    } catch {
      // Ignore export errors
    }
  };

  const colorLabels: Record<WhiteboardColorKey, string> = {
    ink: wb.colorInk,
    blue: wb.colorBlue,
    red: wb.colorRed,
    green: wb.colorGreen,
    amber: wb.colorAmber,
    violet: wb.colorViolet,
  };

  const sizeLabels = {
    thin: wb.sizeThin,
    med: wb.sizeMed,
    thick: wb.sizeThick,
  };

  const toolButtons: Array<{ id: WhiteboardTool; label: string; icon: React.ReactNode }> = [
    { id: 'pen', label: wb.pen, icon: <PenTool className="w-3.5 h-3.5" /> },
    { id: 'highlighter', label: wb.highlighter, icon: <Highlighter className="w-3.5 h-3.5" /> },
    { id: 'line', label: wb.line, icon: <Minus className="w-3.5 h-3.5 -rotate-45" /> },
    { id: 'eraser', label: wb.eraser, icon: <Eraser className="w-3.5 h-3.5" /> },
  ];

  const bgButtons: Array<{ id: WhiteboardBg; label: string }> = [
    { id: 'dots', label: wb.bgDots },
    { id: 'grid', label: wb.bgGrid },
    { id: 'blank', label: wb.bgBlank },
  ];

  return (
    <div
      dir={dir}
      data-whiteboard={questionId}
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-slate-50 dark:bg-slate-950 overflow-hidden'
          : 'rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden min-w-0'
      }
    >
      {/* Fullscreen Top Header + Collapsible Question Preview */}
      {fullscreen && (
        <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <PenTool className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
              <span dir="ltr" className="math-ltr text-xs font-extrabold text-slate-900 dark:text-slate-100 truncate">
                {titleLabel || wb.toggle}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {promptPreview && (
                <button
                  type="button"
                  onClick={() => setShowPrompt((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {showPrompt ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  <span>{showPrompt ? wb.hideQuestion : wb.showQuestion}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setFullscreen(false)}
                aria-label={wb.exitFullscreen}
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg bg-teal-800 hover:bg-teal-900 text-white text-[11px] font-bold cursor-pointer"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{wb.exitFullscreen}</span>
              </button>
            </div>
          </div>
          {promptPreview && showPrompt && (
            <div
              data-wb-prompt-preview="true"
              className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 max-h-40 overflow-y-auto text-xs text-slate-800 dark:text-slate-200"
            >
              {promptPreview}
            </div>
          )}
        </div>
      )}

      {/* Compact Scientific Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 shrink-0">
        {/* Drawing Tools */}
        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
          {toolButtons.map((tb) => {
            const active = tool === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                data-wb-tool={tb.id}
                aria-label={tb.label}
                title={tb.label}
                onClick={() => setTool(tb.id)}
                className={`inline-flex items-center gap-1 h-7 px-2 rounded-md text-[11px] font-bold cursor-pointer ${
                  active
                    ? 'bg-teal-800 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tb.icon}
                <span className="hidden md:inline">{tb.label}</span>
              </button>
            );
          })}
        </div>

        {/* Color Swatches */}
        <div className="inline-flex items-center gap-1 px-1.5 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          {COLOR_KEYS.map((ck) => {
            const active = color === ck && tool !== 'eraser';
            return (
              <button
                key={ck}
                type="button"
                data-wb-color={ck}
                aria-label={colorLabels[ck]}
                title={colorLabels[ck]}
                onClick={() => {
                  setColor(ck);
                  if (tool === 'eraser') setTool('pen');
                }}
                className={`w-5 h-5 rounded-full flex items-center justify-center cursor-pointer transition-transform ${
                  active
                    ? 'ring-2 ring-offset-1 ring-teal-600 dark:ring-offset-slate-900 scale-110'
                    : 'opacity-80 hover:opacity-100'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-black/15 dark:border-white/20"
                  style={{ backgroundColor: COLOR_HEX[theme][ck] }}
                />
              </button>
            );
          })}
        </div>

        {/* Stroke Sizes */}
        <div className="inline-flex items-center gap-0.5 px-1 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          {SIZE_PRESETS.map((sp) => {
            const active = Math.abs(size - sp.value) < 0.1;
            return (
              <button
                key={sp.key}
                type="button"
                data-wb-size={sp.key}
                aria-label={sizeLabels[sp.key]}
                title={sizeLabels[sp.key]}
                onClick={() => setSize(sp.value)}
                className={`w-6 h-6 rounded-md flex items-center justify-center cursor-pointer ${
                  active
                    ? 'bg-teal-50 dark:bg-teal-950/60 ring-1 ring-teal-600'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className="rounded-full bg-slate-800 dark:bg-slate-200"
                  style={{ width: sp.dot, height: sp.dot }}
                />
              </button>
            );
          })}
        </div>

        {/* Paper Background */}
        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
          {bgButtons.map((bb) => {
            const active = bg === bb.id;
            return (
              <button
                key={bb.id}
                type="button"
                data-wb-bg={bb.id}
                aria-label={bb.label}
                title={bb.label}
                onClick={() => setBg(bb.id)}
                className={`h-7 px-2 rounded-md text-[11px] font-bold cursor-pointer ${
                  active
                    ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {bb.label}
              </button>
            );
          })}
        </div>

        {/* Pen-Only Palm Rejection Toggle */}
        <button
          type="button"
          data-wb-pen-only="true"
          aria-pressed={penOnly}
          title={wb.penOnlyHint}
          onClick={() => setPenOnly((v) => !v)}
          className={`inline-flex items-center gap-1 h-8 px-2 rounded-lg border text-[11px] font-bold cursor-pointer ${
            penOnly
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-teal-600'
          }`}
        >
          <span>{wb.penOnly}</span>
        </button>

        {/* Actions */}
        <div className="inline-flex items-center gap-1 ms-auto flex-wrap">
          <button
            type="button"
            data-wb-undo="true"
            disabled={!canUndo}
            aria-label={wb.undo}
            title={wb.undo}
            onClick={handleUndo}
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-slate-300 disabled:opacity-35 cursor-pointer hover:border-teal-600"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-wb-redo="true"
            disabled={!canRedo}
            aria-label={wb.redo}
            title={wb.redo}
            onClick={handleRedo}
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-slate-300 disabled:opacity-35 cursor-pointer hover:border-teal-600"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-wb-expand="true"
            disabled={canvasHeight >= MAX_HEIGHT}
            aria-label={wb.moreSpace}
            title={wb.moreSpace}
            onClick={handleExpand}
            className="inline-flex items-center gap-0.5 h-8 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-bold text-slate-700 dark:text-slate-300 disabled:opacity-35 cursor-pointer hover:border-teal-600"
          >
            <Plus className="w-3 h-3" />
            <span className="hidden sm:inline">{wb.moreSpace.replace(/^\+\s*/, '')}</span>
          </button>
          <button
            type="button"
            data-wb-export="true"
            aria-label={wb.exportPng}
            title={wb.exportPng}
            onClick={handleExportPng}
            className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-wb-clear="true"
            disabled={strokeCount === 0}
            aria-label={confirmClear ? wb.confirmClear : wb.clear}
            title={confirmClear ? wb.confirmClear : wb.clear}
            onClick={handleClearClick}
            className={`inline-flex items-center gap-1 h-8 px-2 rounded-lg border text-[11px] font-bold disabled:opacity-35 cursor-pointer ${
              confirmClear
                ? 'border-red-600 bg-red-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 hover:border-red-400'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            {confirmClear && <span>{wb.confirmClear}</span>}
          </button>
          {!fullscreen && (
            <button
              type="button"
              data-wb-fullscreen="true"
              aria-label={wb.fullscreen}
              title={wb.fullscreen}
              onClick={() => setFullscreen(true)}
              className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:border-teal-600 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          {onClose && !fullscreen && (
            <button
              type="button"
              aria-label={wb.close}
              title={wb.close}
              onClick={onClose}
              className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Canvas Workspace */}
      <div
        className={`relative w-full min-w-0 ${
          fullscreen
            ? 'flex-1 overflow-y-auto overflow-x-hidden bg-slate-100 dark:bg-slate-950 p-2 sm:p-4'
            : 'overflow-hidden'
        }`}
      >
        <div
          ref={canvasBoxRef}
          className={`relative w-full ${
            fullscreen
              ? 'max-w-5xl mx-auto rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden'
              : ''
          }`}
          style={{ height: `${canvasHeight}px` }}
        >
          <canvas
            ref={canvasRef}
            data-wb-canvas={questionId}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishPointer}
            onPointerCancel={finishPointer}
            className={`wb-canvas block w-full h-full ${
              tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair'
            }`}
          />
          {strokeCount === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
              <span className="text-xs font-medium text-slate-400 dark:text-slate-500 max-w-sm">
                {wb.emptyHint}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Subtle Status Strip */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
        <span data-wb-status={saveStatus} className="inline-flex items-center gap-1.5 font-semibold">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              saveStatus === 'saving'
                ? 'bg-amber-500'
                : saveStatus === 'saved'
                  ? 'bg-emerald-500'
                  : 'bg-slate-300 dark:bg-slate-600'
            }`}
          />
          <span>
            {saveStatus === 'saving'
              ? wb.saving
              : saveStatus === 'saved'
                ? wb.autoSaved
                : wb.toggle}
          </span>
        </span>
        <div className="flex items-center gap-2 tabular-nums font-mono">
          {strokeCount > 0 && (
            <span data-wb-stroke-count={strokeCount}>{wb.strokesLabel(strokeCount)}</span>
          )}
          <span>{canvasHeight}px</span>
        </div>
      </div>
    </div>
  );
};
