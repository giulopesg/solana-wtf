"use client";

import { useState, useCallback, useEffect, use } from "react";
import Link from "next/link";
/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface MatchedTerm {
  id: string;
  term: string;
  definition: string;
  category: string;
  categoryLabel: string;
  related: Array<{ id: string; term: string }>;
  matchType: "exact" | "alias" | "partial";
  positions: Array<{ start: number; end: number }>;
}

interface DecodeResult {
  terms: MatchedTerm[];
  explanation: string;
  highlightedText: string;
}

/* ------------------------------------------------------------------ */
/*  Personality data                                                   */
/* ------------------------------------------------------------------ */

const PERSONALITIES = [
  {
    id: "maid",
    name: "Maid-chan",
    emoji: "\uD83C\uDF80",
    color: "#ff6b9d",
    shadow: "rgba(255,107,157,0.4)",
    bg: "linear-gradient(135deg, #ff6b9d, #c850c0)",
    shortDesc: "Kawaii",
    borderClass: "neon-border-pink",
  },
  {
    id: "degen",
    name: "Degen Sensei",
    emoji: "\uD83E\uDD8D",
    color: "#14F195",
    shadow: "rgba(20,241,149,0.4)",
    bg: "linear-gradient(135deg, #14F195, #0ea572)",
    shortDesc: "Based",
    borderClass: "neon-border-green",
  },
  {
    id: "glados",
    name: "GLaDOS",
    emoji: "\uD83E\uDD16",
    color: "#03E1FF",
    shadow: "rgba(3,225,255,0.4)",
    bg: "linear-gradient(135deg, #03E1FF, #0066ff)",
    shortDesc: "Savage",
    borderClass: "neon-border-blue",
  },
  {
    id: "dm",
    name: "DnD Master",
    emoji: "\uD83D\uDC09",
    color: "#DC1FFF",
    shadow: "rgba(220,31,255,0.4)",
    bg: "linear-gradient(135deg, #DC1FFF, #9945ff)",
    shortDesc: "Epic",
    borderClass: "neon-border-magenta",
  },
] as const;

/* ------------------------------------------------------------------ */
/*  Category color mapping                                             */
/* ------------------------------------------------------------------ */

const CATEGORY_COLORS: Record<string, string> = {
  "ai-ml": "#03E1FF",
  "blockchain-general": "#9945FF",
  "core-protocol": "#14F195",
  defi: "#ff6b9d",
  "dev-tools": "#03E1FF",
  infrastructure: "#DC1FFF",
  network: "#14F195",
  "programming-fundamentals": "#9945FF",
  "programming-model": "#14F195",
  security: "#ff6b9d",
  "solana-ecosystem": "#9945FF",
  "token-ecosystem": "#DC1FFF",
  web3: "#03E1FF",
  "zk-compression": "#DC1FFF",
};

/* ------------------------------------------------------------------ */
/*  Highlighted text renderer                                          */
/* ------------------------------------------------------------------ */

function renderHighlightedText(
  highlightedText: string,
  terms: MatchedTerm[]
): React.ReactNode[] {
  // Parse the marker format: [[termId::matched text]]
  const regex = /\[\[([^:]+)::([^\]]+)\]\]/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(highlightedText)) !== null) {
    // Text before this match
    if (match.index > lastIndex) {
      parts.push(
        <span key={key++}>{highlightedText.slice(lastIndex, match.index)}</span>
      );
    }

    const termId = match[1];
    const matchedText = match[2];
    const term = terms.find((t) => t.id === termId);
    const color = term
      ? CATEGORY_COLORS[term.category] || "#9945FF"
      : "#9945FF";

    parts.push(
      <Link
        key={key++}
        href={`/glossary/${termId}`}
        className="relative inline-block font-semibold transition-all duration-200 hover:scale-105"
        style={{
          color,
          textDecoration: "underline",
          textDecorationColor: `${color}50`,
          textUnderlineOffset: "3px",
        }}
        title={term?.definition?.slice(0, 120) || ""}
      >
        {matchedText}
      </Link>
    );

    lastIndex = match.index + match[0].length;
  }

  // Remaining text
  if (lastIndex < highlightedText.length) {
    parts.push(
      <span key={key++}>{highlightedText.slice(lastIndex)}</span>
    );
  }

  return parts;
}

/* ------------------------------------------------------------------ */
/*  Explanation renderer (basic markdown: **bold**)                     */
/* ------------------------------------------------------------------ */

function renderExplanation(text: string): React.ReactNode[] {
  const lines = text.split("\n");
  const result: React.ReactNode[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line === "") {
      result.push(<br key={`br-${i}`} />);
      continue;
    }

    // Parse **bold** segments
    const segments: React.ReactNode[] = [];
    const boldRegex = /\*\*([^*]+)\*\*/g;
    let lastIdx = 0;
    let boldMatch: RegExpExecArray | null;
    let segKey = 0;

    while ((boldMatch = boldRegex.exec(line)) !== null) {
      if (boldMatch.index > lastIdx) {
        segments.push(
          <span key={`s-${i}-${segKey++}`}>
            {line.slice(lastIdx, boldMatch.index)}
          </span>
        );
      }
      segments.push(
        <strong
          key={`s-${i}-${segKey++}`}
          className="text-text-primary font-semibold"
        >
          {boldMatch[1]}
        </strong>
      );
      lastIdx = boldMatch.index + boldMatch[0].length;
    }

    if (lastIdx < line.length) {
      segments.push(
        <span key={`s-${i}-${segKey++}`}>{line.slice(lastIdx)}</span>
      );
    }

    result.push(
      <span key={`line-${i}`}>
        {segments}
        {i < lines.length - 1 && lines[i + 1] !== "" ? "\n" : ""}
      </span>
    );
  }

  return result;
}

/* ------------------------------------------------------------------ */
/*  Loading dots component                                             */
/* ------------------------------------------------------------------ */

function LoadingDots({ color }: { color: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block w-2 h-2 rounded-full animate-bounce"
          style={{
            background: color,
            animationDelay: `${i * 0.15}s`,
            animationDuration: "0.6s",
          }}
        />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Main decoder page component                                        */
/* ------------------------------------------------------------------ */

export default function DecoderPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = use(searchParams);

  const initialTerm =
    typeof params.term === "string" ? params.term : "";
  const initialPersonality =
    typeof params.personality === "string"
      ? params.personality
      : "degen";

  const [inputText, setInputText] = useState(initialTerm);
  const [selectedPersonality, setSelectedPersonality] = useState(
    PERSONALITIES.find((p) => p.id === initialPersonality)
      ? initialPersonality
      : "degen"
  );
  const [result, setResult] = useState<DecodeResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activePersonality = PERSONALITIES.find(
    (p) => p.id === selectedPersonality
  )!;

  // Auto-decode if URL params include a term
  useEffect(() => {
    if (initialTerm) {
      handleDecode();
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDecode = useCallback(async () => {
    const text = inputText.trim();
    if (!text) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/decode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          personality: selectedPersonality,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(
          (err as { error?: string }).error || `Request failed (${res.status})`
        );
      }

      const data: DecodeResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setIsLoading(false);
    }
  }, [inputText, selectedPersonality]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleDecode();
      }
    },
    [handleDecode]
  );

  // Collect all related terms from results (deduplicated, excluding already-found terms)
  const relatedTerms =
    result?.terms
      .flatMap((t) => t.related)
      .filter(
        (rt, idx, arr) =>
          // Deduplicate
          arr.findIndex((x) => x.id === rt.id) === idx &&
          // Exclude terms already in results
          !result.terms.some((t) => t.id === rt.id)
      )
      .slice(0, 8) || [];

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{ background: "var(--bg-0)" }}
    >
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="orb animate-pulse-glow"
          style={{
            width: 600,
            height: 600,
            background: activePersonality.color,
            top: -200,
            left: "20%",
          }}
        />
        <div
          className="orb animate-pulse-glow"
          style={{
            width: 500,
            height: 500,
            background: "var(--sol-green)",
            top: -100,
            right: "10%",
            animationDelay: "1.5s",
          }}
        />
        <div
          className="orb animate-pulse-glow"
          style={{
            width: 350,
            height: 350,
            background: "var(--sol-magenta)",
            bottom: "20%",
            left: "5%",
            animationDelay: "2.5s",
            opacity: 0.2,
          }}
        />
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sol-purple to-sol-green flex items-center justify-center">
              <span
                className="text-white"
                style={{
                  fontFamily: "var(--font-pixel)",
                  fontSize: "8px",
                }}
              >
                W
              </span>
            </div>
            <span className="gradient-text text-lg font-bold tracking-tight">
              Solana WTF
            </span>
          </Link>
        </div>
        <div className="flex items-center gap-5 text-sm">
          <Link
            href="/glossary"
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            Glossary
          </Link>
          <Link
            href="/decoder"
            className="text-text-primary font-medium transition-colors"
            style={{ color: "var(--sol-purple)" }}
          >
            Decoder
          </Link>
          <Link
            href="/games"
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            Games
          </Link>
        </div>
      </nav>

      {/* ============================================ */}
      {/* MAIN CONTENT                                  */}
      {/* ============================================ */}
      <main className="relative z-10 px-8 pt-6 pb-20 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.1] mb-3">
            <span className="gradient-text">Decoder</span>
          </h1>
          <p className="text-text-secondary text-base max-w-lg">
            Paste any Solana error, code, transaction, or question. Get it
            decoded with every term explained.
          </p>
        </div>

        {/* ============================================ */}
        {/* INPUT AREA                                    */}
        {/* ============================================ */}
        <div className="mb-8">
          <div className="search-glow rounded-2xl p-2">
            {/* Textarea */}
            <div className="relative">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Paste your error, code, or just type a question...\n\ne.g. "Error: Account not initialized. Expected PDA derived from seeds..."\ne.g. "wtf is rent-exempt?"\ne.g. "difference between PDA and keypair"`}
                className="w-full bg-transparent text-text-primary text-sm px-5 pt-4 pb-3 rounded-xl resize-none outline-none placeholder:text-text-muted/60 min-h-[160px]"
                style={{ fontFamily: "var(--font-mono)" }}
                maxLength={5000}
              />
              {/* Character count */}
              {inputText.length > 0 && (
                <div
                  className="absolute bottom-2 right-4 text-text-muted"
                  style={{
                    fontFamily: "var(--font-pixel)",
                    fontSize: "7px",
                  }}
                >
                  {inputText.length}/5000
                </div>
              )}
            </div>

            {/* Bottom bar: personality picker + decode button */}
            <div className="flex items-center justify-between px-3 pb-2 pt-1">
              {/* Personality picker */}
              <div className="flex items-center gap-2">
                <span className="text-text-muted text-xs mr-1">Guide:</span>
                {PERSONALITIES.map((p) => {
                  const isActive = p.id === selectedPersonality;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPersonality(p.id)}
                      className="group relative flex items-center justify-center w-9 h-9 rounded-full transition-all duration-300 hover:scale-110"
                      style={{
                        background: p.bg,
                        boxShadow: isActive
                          ? `0 0 20px ${p.shadow}, 0 0 40px ${p.shadow}`
                          : `0 0 0px ${p.shadow}`,
                        outline: isActive
                          ? `2px solid ${p.color}`
                          : "2px solid transparent",
                        outlineOffset: "2px",
                        opacity: isActive ? 1 : 0.6,
                      }}
                      title={`${p.name} \u2014 ${p.shortDesc}`}
                    >
                      <span className="text-lg">{p.emoji}</span>
                      {/* Tooltip */}
                      <div
                        className="absolute -top-10 left-1/2 -translate-x-1/2 text-text-primary text-[10px] px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-border"
                        style={{ background: "var(--surface-3)" }}
                      >
                        {p.name}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Decode button */}
              <button
                onClick={handleDecode}
                disabled={isLoading || !inputText.trim()}
                className="neon-btn text-sm py-2.5 px-8 flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
              >
                {isLoading ? (
                  <>
                    Decoding <LoadingDots color="#ffffff" />
                  </>
                ) : (
                  <>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                    Decode
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Keyboard shortcut hint */}
          <div className="mt-2 text-text-muted text-xs flex items-center gap-1.5">
            <kbd
              className="px-1.5 py-0.5 rounded text-[10px] border border-border"
              style={{ background: "var(--surface-2)" }}
              suppressHydrationWarning
            >
              {typeof navigator !== "undefined" &&
              /Mac/i.test(navigator.userAgent || "")
                ? "\u2318"
                : "Ctrl"}
            </kbd>
            <span>+</span>
            <kbd
              className="px-1.5 py-0.5 rounded text-[10px] border border-border"
              style={{ background: "var(--surface-2)" }}
            >
              Enter
            </kbd>
            <span className="ml-1">to decode</span>
          </div>
        </div>

        {/* ============================================ */}
        {/* ERROR STATE                                   */}
        {/* ============================================ */}
        {error && (
          <div
            className="rounded-2xl p-5 mb-8 border"
            style={{
              background: "rgba(255,107,157,0.05)",
              borderColor: "rgba(255,107,157,0.3)",
            }}
          >
            <div className="flex items-center gap-2 text-sol-pink text-sm font-medium mb-1">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              Decode failed
            </div>
            <p className="text-text-secondary text-sm">{error}</p>
          </div>
        )}

        {/* ============================================ */}
        {/* LOADING STATE                                 */}
        {/* ============================================ */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-3xl animate-float"
              style={{
                background: activePersonality.bg,
                boxShadow: `0 0 30px ${activePersonality.shadow}`,
              }}
            >
              {activePersonality.emoji}
            </div>
            <div className="flex items-center gap-2 text-text-secondary text-sm">
              <span>{activePersonality.name} is thinking</span>
              <LoadingDots color={activePersonality.color} />
            </div>
          </div>
        )}

        {/* ============================================ */}
        {/* RESULTS                                       */}
        {/* ============================================ */}
        {result && !isLoading && (
          <div className="space-y-8">
            {/* Decoded text with highlights */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="pixel-badge"
                  style={{
                    borderColor: activePersonality.color,
                    color: activePersonality.color,
                  }}
                >
                  DECODED
                </span>
                <span className="text-text-muted text-xs">
                  {result.terms.length} term
                  {result.terms.length !== 1 ? "s" : ""} found
                </span>
              </div>

              <div
                className="glow-card p-6 hover:transform-none"
                style={{
                  cursor: "default",
                }}
              >
                <div
                  className="text-sm leading-relaxed text-text-secondary whitespace-pre-wrap"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {renderHighlightedText(result.highlightedText, result.terms)}
                </div>
              </div>
            </section>

            {/* AI Explanation */}
            <section>
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-base"
                  style={{
                    background: activePersonality.bg,
                    boxShadow: `0 0 16px ${activePersonality.shadow}`,
                  }}
                >
                  {activePersonality.emoji}
                </div>
                <div>
                  <div
                    className="text-xs font-semibold"
                    style={{ color: activePersonality.color }}
                  >
                    {activePersonality.name}
                  </div>
                  <div className="text-text-muted text-[10px]">
                    {activePersonality.shortDesc} mode
                  </div>
                </div>
              </div>

              <div
                className={`rounded-2xl p-6 ${activePersonality.borderClass}`}
                style={{
                  background: `linear-gradient(135deg, ${activePersonality.color}08, ${activePersonality.color}03)`,
                }}
              >
                <div className="text-sm leading-relaxed text-text-secondary whitespace-pre-wrap">
                  {renderExplanation(result.explanation)}
                </div>
              </div>
            </section>

            {/* Terms found */}
            {result.terms.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-base font-semibold text-text-secondary">
                    Terms found
                  </h2>
                  <span className="pixel-badge border-sol-purple text-sol-purple">
                    {result.terms.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {result.terms.map((t) => {
                    const catColor =
                      CATEGORY_COLORS[t.category] || "#9945FF";
                    return (
                      <Link href={`/glossary/${t.id}`} key={t.id}>
                        <div
                          className="glow-card p-4 group"
                          style={{ cursor: "pointer" }}
                        >
                          {/* Header */}
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h3
                              className="font-semibold text-sm text-text-primary group-hover:text-sol-purple transition-colors"
                            >
                              {t.term}
                            </h3>
                            <span
                              className="shrink-0 text-[10px] px-2 py-0.5 rounded-full border"
                              style={{
                                color: catColor,
                                borderColor: `${catColor}40`,
                                background: `${catColor}10`,
                              }}
                            >
                              {t.categoryLabel}
                            </span>
                          </div>

                          {/* Definition preview */}
                          <p className="text-text-muted text-xs leading-relaxed line-clamp-2">
                            {t.definition}
                          </p>

                          {/* Match type badge */}
                          <div className="mt-2 flex items-center gap-2">
                            <span
                              className="text-text-muted"
                              style={{
                                fontFamily: "var(--font-pixel)",
                                fontSize: "6px",
                              }}
                            >
                              {t.matchType === "exact"
                                ? "EXACT MATCH"
                                : t.matchType === "alias"
                                  ? "ALIAS MATCH"
                                  : "PARTIAL MATCH"}
                            </span>
                            {t.positions.length > 1 && (
                              <span
                                className="text-text-muted"
                                style={{
                                  fontFamily: "var(--font-pixel)",
                                  fontSize: "6px",
                                }}
                              >
                                x{t.positions.length}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Related terms suggestions */}
            {relatedTerms.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-base font-semibold text-text-secondary">
                    Related terms
                  </h2>
                  <span className="pixel-badge border-sol-green text-sol-green">
                    EXPLORE
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {relatedTerms.map((rt) => (
                    <Link href={`/glossary/${rt.id}`} key={rt.id}>
                      <span className="category-pill text-xs">{rt.term}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Decode again prompt */}
            <div className="text-center pt-4">
              <button
                onClick={() => {
                  setResult(null);
                  setInputText("");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="text-text-muted text-xs hover:text-text-secondary transition-colors"
              >
                Decode something else
              </button>
            </div>
          </div>
        )}

        {/* ============================================ */}
        {/* EMPTY STATE — shown before first decode       */}
        {/* ============================================ */}
        {!result && !isLoading && !error && (
          <div className="pt-8">
            {/* Example queries */}
            <div className="mb-6">
              <span className="text-text-muted text-xs mb-3 block">
                Try one of these:
              </span>
              <div className="flex flex-wrap gap-2">
                {[
                  'Error: Account not initialized. Expected PDA derived from seeds',
                  'wtf is rent-exempt?',
                  'Transaction simulation failed: Blockhash not found',
                  'Program failed to complete: BPF program panicked',
                  'difference between PDA and keypair account',
                  'what is Proof of History and how does it relate to Tower BFT?',
                ].map((example) => (
                  <button
                    key={example}
                    onClick={() => setInputText(example)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-border text-text-muted hover:text-text-secondary hover:border-border-hover transition-all duration-200"
                    style={{ background: "var(--surface-1)" }}
                  >
                    {example.length > 50
                      ? example.slice(0, 50) + "..."
                      : example}
                  </button>
                ))}
              </div>
            </div>

            {/* Personality preview cards */}
            <div>
              <span className="text-text-muted text-xs mb-3 block">
                Choose your guide:
              </span>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {PERSONALITIES.map((p) => {
                  const isActive = p.id === selectedPersonality;
                  return (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPersonality(p.id)}
                      className="rounded-2xl p-4 text-left transition-all duration-300 hover:translate-y-[-4px] group"
                      style={{
                        background: isActive
                          ? `linear-gradient(135deg, ${p.color}15, ${p.color}05)`
                          : `linear-gradient(135deg, ${p.color}08, ${p.color}03)`,
                        border: isActive
                          ? `1px solid ${p.color}50`
                          : `1px solid ${p.color}15`,
                        boxShadow: isActive
                          ? `0 0 20px ${p.shadow}`
                          : "none",
                      }}
                    >
                      <div className="text-2xl mb-2">{p.emoji}</div>
                      <div
                        className="text-xs font-semibold mb-0.5"
                        style={{ color: p.color }}
                      >
                        {p.name}
                      </div>
                      <div className="text-text-muted text-[10px]">
                        {p.shortDesc} explanations
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border px-8 py-8">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-sol-purple to-sol-green flex items-center justify-center">
              <span
                className="text-white"
                style={{
                  fontFamily: "var(--font-pixel)",
                  fontSize: "5px",
                }}
              >
                W
              </span>
            </div>
            <span className="text-text-muted text-xs">
              Solana WTF &mdash; What The Fork?!
            </span>
          </div>
          <div className="text-text-muted text-xs">
            Powered by{" "}
            <span className="text-sol-purple">@stbr/solana-glossary</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
