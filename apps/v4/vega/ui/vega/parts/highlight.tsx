import type { CSSProperties, ReactNode } from "react";
import { createHighlighterCore, type GrammarState, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

// Each language loads the first time it's used.
const languages = {
  bash: () => import("shiki/langs/shellscript.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  diff: () => import("shiki/langs/diff.mjs"),
  go: () => import("shiki/langs/go.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  typescript: () => import("shiki/langs/typescript.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
};

const aliases: Record<string, keyof typeof languages> = {
  js: "javascript",
  md: "markdown",
  py: "python",
  sh: "bash",
  shell: "bash",
  shellscript: "bash",
  ts: "typescript",
  yml: "yaml",
  zsh: "bash",
};

const THEME = "vesper";

let shared: Promise<HighlighterCore> | undefined;

function getShiki() {
  shared ??= createHighlighterCore({
    themes: [import("shiki/themes/vesper.mjs")],
    langs: [],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  });
  return shared;
}

function resolve(language: string) {
  const name = language.toLowerCase();
  if (name === "ansi") return name;
  if (name in languages) return name as keyof typeof languages;
  return aliases[name] ?? null;
}

// shiki's font style is a bit field (1 italic, 2 bold, 4 underline), or -1 when unset.
function tokenStyle(color: string | undefined, style = 0): CSSProperties {
  const fontStyle = Math.max(style, 0);
  return {
    color,
    fontStyle: fontStyle & 1 ? "italic" : undefined,
    fontWeight: fontStyle & 2 ? "bold" : undefined,
    textDecoration: fontStyle & 4 ? "underline" : undefined,
  };
}

export type Highlighter = {
  /** One React node per line, and the grammar state after the last, to carry on from. */
  highlight(code: string, state?: GrammarState): { lines: ReactNode[]; state: GrammarState | undefined };
};

/** Loads a language and returns its highlighter, or null for a language that isn't listed. */
export async function loadHighlighter(language: string): Promise<Highlighter | null> {
  const lang = resolve(language);
  if (!lang) return null;

  const shiki = await getShiki();
  if (lang !== "ansi" && !shiki.getLoadedLanguages().includes(lang)) await shiki.loadLanguage(languages[lang]());

  return {
    highlight(code, state) {
      const tokenize = (text: string) => shiki.codeToTokens(text, { lang, theme: THEME, grammarState: state }).tokens;
      // ANSI has no grammar state, so each line is tokenized alone and looks the same streamed or whole.
      const tokens = lang === "ansi" ? code.split("\n").flatMap((line) => tokenize(line)) : tokenize(code);

      return {
        lines: tokens.map((line) =>
          line.map((token, index) => (
            <span key={index} style={tokenStyle(token.color, token.fontStyle)}>
              {token.content}
            </span>
          )),
        ),
        state: shiki.getLastGrammarState(tokens),
      };
    },
  };
}

/** Highlights on the server, so shiki stays out of the client bundle. Null for an unlisted language. */
export async function highlightCode(code: string, language: string): Promise<ReactNode[] | null> {
  const highlighter = await loadHighlighter(language);
  return highlighter ? highlighter.highlight(code.replace(/\n$/, "")).lines : null;
}
