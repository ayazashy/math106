import { useEffect, useState } from 'react';

export type WhiteboardTool = 'pen' | 'highlighter' | 'line' | 'eraser';
export type WhiteboardColorKey = 'ink' | 'blue' | 'red' | 'green' | 'amber' | 'violet';
export type WhiteboardBg = 'dots' | 'grid' | 'blank';
export type StrokePoint = [number, number, number]; // [x, y, pressure]

export interface WhiteboardStroke {
  id: string;
  tool: 'pen' | 'highlighter' | 'line';
  color: WhiteboardColorKey;
  size: number;
  points: StrokePoint[];
  isPenInput?: boolean;
}

export interface WhiteboardDoc {
  questionId: string;
  version: 1;
  updatedAt: string;
  canvasHeight: number;
  strokes: WhiteboardStroke[];
}

export interface WhiteboardPrefs {
  color: WhiteboardColorKey;
  size: number;
  bg: WhiteboardBg;
  penOnly: boolean;
}

const DB_NAME = 'math106_whiteboards_v1';
const DB_VERSION = 1;
const STORE_NAME = 'boards';
const PREFS_KEY = 'math106_wb_prefs_v1';
const FB_PREFIX = 'math106_wb_fb_';
const FB_INDEX_KEY = 'math106_wb_fb_index';

const DEFAULT_PREFS: WhiteboardPrefs = {
  color: 'ink',
  size: 4,
  bg: 'dots',
  penOnly: false,
};

type BoardChangeListener = (questionId: string, hasContent: boolean) => void;
const listeners = new Set<BoardChangeListener>();

function emitBoardChange(questionId: string, hasContent: boolean) {
  listeners.forEach((fn) => fn(questionId, hasContent));
}

export function subscribeBoardChanges(fn: BoardChangeListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openBoardsDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    dbPromise = Promise.resolve(null);
    return dbPromise;
  }
  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'questionId' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function readFbIndex(): string[] {
  try {
    const raw = localStorage.getItem(FB_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeFbIndex(ids: string[]) {
  try {
    localStorage.setItem(FB_INDEX_KEY, JSON.stringify(Array.from(new Set(ids))));
  } catch {
    // Ignore quota errors
  }
}

function fbLoadBoard(questionId: string): WhiteboardDoc | null {
  try {
    const raw = localStorage.getItem(`${FB_PREFIX}${questionId}`);
    if (!raw) return null;
    const doc = JSON.parse(raw) as WhiteboardDoc;
    if (!doc || !Array.isArray(doc.strokes)) return null;
    return doc;
  } catch {
    return null;
  }
}

function fbSaveBoard(doc: WhiteboardDoc): void {
  try {
    const idx = new Set(readFbIndex());
    if (doc.strokes.length === 0) {
      localStorage.removeItem(`${FB_PREFIX}${doc.questionId}`);
      idx.delete(doc.questionId);
    } else {
      localStorage.setItem(`${FB_PREFIX}${doc.questionId}`, JSON.stringify(doc));
      idx.add(doc.questionId);
    }
    writeFbIndex(Array.from(idx));
  } catch {
    // Ignore quota errors
  }
}

export async function loadBoard(questionId: string): Promise<WhiteboardDoc | null> {
  const db = await openBoardsDb();
  if (!db) return fbLoadBoard(questionId);
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(questionId);
      req.onsuccess = () => {
        const res = req.result as WhiteboardDoc | undefined;
        resolve(res && Array.isArray(res.strokes) ? res : null);
      };
      req.onerror = () => resolve(fbLoadBoard(questionId));
    } catch {
      resolve(fbLoadBoard(questionId));
    }
  });
}

export async function saveBoard(doc: WhiteboardDoc): Promise<void> {
  const hasContent = doc.strokes.length > 0;
  const db = await openBoardsDb();
  if (!db) {
    fbSaveBoard(doc);
    emitBoardChange(doc.questionId, hasContent);
    return;
  }
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      if (hasContent) {
        store.put(doc);
      } else {
        store.delete(doc.questionId);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => {
        fbSaveBoard(doc);
        resolve();
      };
      tx.onabort = () => {
        fbSaveBoard(doc);
        resolve();
      };
    } catch {
      fbSaveBoard(doc);
      resolve();
    }
  });
  emitBoardChange(doc.questionId, hasContent);
}

export async function getSavedBoardIds(): Promise<Set<string>> {
  const db = await openBoardsDb();
  if (!db) return new Set(readFbIndex());
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAllKeys();
      req.onsuccess = () => {
        const keys = (req.result || []).map((k) => String(k));
        resolve(new Set(keys));
      };
      req.onerror = () => resolve(new Set(readFbIndex()));
    } catch {
      resolve(new Set(readFbIndex()));
    }
  });
}

export function loadWhiteboardPrefs(): WhiteboardPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const p = JSON.parse(raw) as Partial<WhiteboardPrefs>;
    const validColors: WhiteboardColorKey[] = ['ink', 'blue', 'red', 'green', 'amber', 'violet'];
    const validBgs: WhiteboardBg[] = ['dots', 'grid', 'blank'];
    return {
      color: p.color && validColors.includes(p.color) ? p.color : DEFAULT_PREFS.color,
      size: typeof p.size === 'number' && p.size >= 1.5 && p.size <= 12 ? p.size : DEFAULT_PREFS.size,
      bg: p.bg && validBgs.includes(p.bg) ? p.bg : DEFAULT_PREFS.bg,
      penOnly: Boolean(p.penOnly),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveWhiteboardPrefs(prefs: WhiteboardPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore quota errors
  }
}

export function useSavedWhiteboardIds(): Set<string> {
  const [ids, setIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let alive = true;
    getSavedBoardIds().then((loaded) => {
      if (alive) setIds(loaded);
    });
    const unsub = subscribeBoardChanges((questionId, hasContent) => {
      setIds((prev) => {
        const has = prev.has(questionId);
        if (has === hasContent) return prev;
        const next = new Set(prev);
        if (hasContent) next.add(questionId);
        else next.delete(questionId);
        return next;
      });
    });
    return () => {
      alive = false;
      unsub();
    };
  }, []);

  return ids;
}
