"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { GrammarState } from "shiki/core";
import { loadHighlighter, type Highlighter } from "./highlight";

type Done = { highlighter: Highlighter | null; text: string; lines: ReactNode[]; state?: GrammarState };

/**
 * One React node per line, for `CodeBlockLine`. Plain lines until the language loads, and for an
 * unlisted one. While code streams in, only the new lines are tokenized.
 */
export function useHighlightedCode(value: string, language: string): ReactNode[] {
  const code = value.endsWith("\n") ? value.slice(0, -1) : value;
  const [loaded, setLoaded] = useState<{ language: string; highlighter: Highlighter | null } | null>(null);
  const highlighter = loaded?.language === language ? loaded.highlighter : null;

  useEffect(() => {
    let cancelled = false;
    loadHighlighter(language)
      .then((next) => {
        if (!cancelled) setLoaded({ language, highlighter: next });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [language]);

  const [done, setDone] = useState<Done>({ highlighter: null, text: "", lines: [] });

  let next = done;
  if (next.highlighter !== highlighter || !code.startsWith(next.text)) next = { highlighter, text: "", lines: [] };

  const end = code.lastIndexOf("\n") + 1;
  if (highlighter && end > next.text.length) {
    const result = highlighter.highlight(code.slice(next.text.length, end - 1), next.state);
    next = { highlighter, text: code.slice(0, end), lines: [...next.lines, ...result.lines], state: result.state };
  }
  if (next !== done) setDone(next);

  // The last line may still be arriving, so it's tokenized on every render.
  const tail = code.slice(end);

  return useMemo(() => {
    if (!highlighter) return code.split("\n");
    return [...next.lines, highlighter.highlight(tail, next.state).lines[0]];
  }, [code, highlighter, next, tail]);
}
