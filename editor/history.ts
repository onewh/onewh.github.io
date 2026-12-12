import { useEffect, useRef, useState } from 'react';
import type { Content, DocumentState, Version } from './model';

const key = 'wh-portfolio-editor-v1';
export type Saved = { revision: string; content: Content };
type Local = { revision: string; doc: DocumentState; versions: Version[] };
function start(server: Saved): Local {
  const base = {
    revision: server.revision,
    doc: { content: server.content, review: {} },
    versions: [],
  };
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return base;
    const previous = JSON.parse(raw) as Local;
    if (previous.revision === server.revision) return previous;
    return {
      ...base,
      versions: [
        { at: Date.now(), doc: previous.doc },
        ...previous.versions,
      ].slice(0, 10),
    };
  } catch {
    return base;
  }
}
export function useDraft(server: Saved) {
  const [local, setLocal] = useState(() => start(server));
  const [storageError, setStorageError] = useState(false);
  const [past, setPast] = useState<DocumentState[]>([]);
  const [future, setFuture] = useState<DocumentState[]>([]);
  const group = useRef('');
  const { doc, revision, versions } = local;
  useEffect(() => {
    function persist() {
      try {
        localStorage.setItem(key, JSON.stringify(local));
        setStorageError(false);
      } catch {
        setStorageError(true);
      }
    }
    const timer = setTimeout(persist, 150);
    window.addEventListener('pagehide', persist);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', persist);
    };
  }, [local]);
  function edit(fn: (v: DocumentState) => void, field = '') {
    const next = structuredClone(doc);
    fn(next);
    if (!field || field !== group.current) setPast([...past.slice(-49), doc]);
    group.current = field;
    setFuture([]);
    setLocal({ ...local, doc: next });
  }
  function undo(redo = false) {
    group.current = '';
    const list = redo ? future : past;
    if (!list.length) return;
    setPast(redo ? [...past, doc] : past.slice(0, -1));
    setFuture(redo ? future.slice(0, -1) : [...future, doc]);
    setLocal({ ...local, doc: list[list.length - 1] });
  }
  function snapshot(next = doc, rev = revision) {
    group.current = '';
    const entry = { doc: next, at: Date.now() };
    setLocal({
      revision: rev,
      doc: next,
      versions: [entry, ...versions].slice(0, 10),
    });
  }
  return {
    doc,
    revision,
    versions,
    storageError,
    edit,
    undo,
    snapshot,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    finish: () => {
      group.current = '';
    },
  };
}

export async function request<T>(url: string, body?: object): Promise<T> {
  const response = await fetch(
    '/api/' + url,
    body
      ? {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Portfolio-Editor': '1',
          },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error || '操作失败，请重试。');
  return data as T;
}
