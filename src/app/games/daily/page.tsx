"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import CyberNav from "@/components/cyber-nav";
import CyberFooter from "@/components/cyber-footer";
import type { GlossaryTerm } from "@/lib/glossary-client";
import { CATEGORY_LABELS } from "@/lib/glossary-client";
import { recordGameResult } from "@/lib/unlocks";

function censorDefinition(definition: string, termName: string): string {
  // Remove the term name itself and close variations
  let censored = definition;
  const termWords = termName.split(/[\s\-()]+/).filter((w) => w.length > 2);

  for (const word of termWords) {
    const regex = new RegExp(`\\b${word}\\b`, "gi");
    censored = censored.replace(regex, "\u2588".repeat(word.length));
  }

  return censored;
}

function getDailyIndex(totalTerms: number): number {
  const today = new Date();
  const seed =
    today.getFullYear() * 10000 +
    (today.getMonth() + 1) * 100 +
    today.getDate();
  return seed % totalTerms;
}

export default function WTFDaily() {
  const [allTerms, setAllTerms] = useState<GlossaryTerm[]>([]);
  const [dailyTerm, setDailyTerm] = useState<GlossaryTerm | null>(null);
  const [guess, setGuess] = useState("");
  const [attempts, setAttempts] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const [suggestions, setSuggestions] = useState<GlossaryTerm[]>([]);

  useEffect(() => {
    fetch("/api/games/terms?count=100")
      .then((r) => r.json())
      .then((terms: GlossaryTerm[]) => {
        setAllTerms(terms);
        const idx = getDailyIndex(terms.length);
        setDailyTerm(terms[idx]);
      });
  }, []);

  useEffect(() => {
    if (solved) {
      recordGameResult("daily", 1);
    }
  }, [solved]);

  const handleGuess = () => {
    if (!guess.trim() || !dailyTerm || solved) return;

    const normalized = guess.trim().toLowerCase();
    const termNormalized = dailyTerm.term.toLowerCase();
    const idNormalized = dailyTerm.id.toLowerCase();
    const aliasMatch = dailyTerm.aliases?.some(
      (a) => a.toLowerCase() === normalized
    );

    setAttempts((prev) => [...prev, guess.trim()]);

    if (
      normalized === termNormalized ||
      normalized === idNormalized ||
      aliasMatch
    ) {
      setSolved(true);
    }

    setGuess("");
    setSuggestions([]);
  };

  const handleInputChange = (value: string) => {
    setGuess(value);
    if (value.length >= 2) {
      const matches = allTerms
        .filter(
          (t) =>
            t.term.toLowerCase().includes(value.toLowerCase()) ||
            t.id.toLowerCase().includes(value.toLowerCase())
        )
        .slice(0, 5);
      setSuggestions(matches);
    } else {
      setSuggestions([]);
    }
  };

  const revealHint = () => {
    setHintLevel((h) => Math.min(h + 1, 3));
  };

  const getHints = () => {
    if (!dailyTerm) return [];
    const hints: string[] = [];
    if (hintLevel >= 1)
      hints.push(`Category: ${CATEGORY_LABELS[dailyTerm.category] || dailyTerm.category}`);
    if (hintLevel >= 2)
      hints.push(`Starts with: ${dailyTerm.term.charAt(0).toUpperCase()}`);
    if (hintLevel >= 3 && dailyTerm.related)
      hints.push(`Related to: ${dailyTerm.related.slice(0, 2).join(", ")}`);
    return hints;
  };

  if (!dailyTerm) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-0)" }}>
        <div className="text-text-muted">Loading today&apos;s challenge...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg-0)" }}>
      <CyberNav backTo={{ href: "/games", label: "Games" }} />

      <div className="flex-1 max-w-2xl mx-auto px-4 sm:px-8 py-8 sm:py-12 w-full">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">&#10067;</div>
          <h1 className="text-3xl font-bold mb-2">
            <span className="gradient-text">WTF Daily</span>
          </h1>
          <p className="text-text-muted text-sm">
            Read the censored definition. Guess the term.
          </p>
        </div>

        {/* Censored definition */}
        <div className="glow-card p-6 mb-6">
          <div className="text-text-muted text-xs uppercase tracking-wider mb-3">
            Today&apos;s definition
          </div>
          <p className="text-text-primary text-sm leading-relaxed" style={{ fontFamily: "var(--font-mono)" }}>
            {censorDefinition(dailyTerm.definition, dailyTerm.term)}
          </p>
        </div>

        {/* Hints */}
        {getHints().length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {getHints().map((hint, i) => (
              <span key={i} className="pixel-badge border-sol-blue text-sol-blue">
                {hint}
              </span>
            ))}
          </div>
        )}

        {!solved ? (
          <>
            {/* Guess input */}
            <div className="relative mb-4">
              <div className="search-glow flex items-center px-4 py-3 gap-3">
                <input
                  type="text"
                  value={guess}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleGuess()}
                  placeholder="Type your guess..."
                  className="bg-transparent text-text-primary text-sm outline-none flex-1"
                />
                <button onClick={handleGuess} className="neon-btn text-xs py-2 px-6">
                  Guess
                </button>
              </div>

              {/* Autocomplete suggestions */}
              {suggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 overflow-hidden z-20" style={{ background: "var(--surface-2)", border: "1px solid var(--border)", clipPath: "polygon(8px 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 8px)" }}>
                  {suggestions.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setGuess(s.term);
                        setSuggestions([]);
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-text-secondary hover:text-text-primary hover:bg-surface-3 transition-colors"
                    >
                      {s.term}
                      <span className="text-text-muted text-xs ml-2">
                        {CATEGORY_LABELS[s.category] || s.category}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 mb-6">
              <button
                onClick={revealHint}
                disabled={hintLevel >= 3}
                className="text-text-muted text-xs hover:text-sol-blue transition-colors disabled:opacity-30"
              >
                &#128161; Reveal hint ({3 - hintLevel} left)
              </button>
              <span className="text-text-muted text-xs">
                {attempts.length} attempt{attempts.length !== 1 ? "s" : ""}
              </span>
            </div>

            {/* Previous attempts */}
            {attempts.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {attempts.map((a, i) => (
                  <span
                    key={i}
                    className="text-xs px-3 py-1"
                    style={{
                      background: "rgba(255,77,77,0.1)",
                      border: "1px solid rgba(255,77,77,0.2)",
                      color: "#FF4D4D",
                      clipPath: "polygon(2px 0%, calc(100% - 2px) 0%, 100% 2px, 100% calc(100% - 2px), calc(100% - 2px) 100%, 2px 100%, 0% calc(100% - 2px), 0% 2px)",
                    }}
                  >
                    {a}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          /* SOLVED */
          <div className="text-center">
            <div className="glow-card p-6 mb-6 neon-border-green">
              <div className="text-4xl mb-3">&#127881;</div>
              <h3 className="text-xl font-bold text-sol-green mb-2">
                {dailyTerm.term}
              </h3>
              <p className="text-text-secondary text-sm leading-relaxed mb-3">
                {dailyTerm.definition}
              </p>
              <div className="flex items-center justify-center gap-3 text-xs">
                <span className="category-pill" style={{ borderColor: "var(--sol-purple)", color: "var(--sol-purple)" }}>
                  {CATEGORY_LABELS[dailyTerm.category] || dailyTerm.category}
                </span>
                <span className="text-text-muted">
                  Solved in {attempts.length} attempt{attempts.length !== 1 ? "s" : ""}
                  {hintLevel > 0 ? ` with ${hintLevel} hint${hintLevel !== 1 ? "s" : ""}` : " with no hints!"}
                </span>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <Link href={`/glossary/${dailyTerm.id}`} className="neon-btn text-sm py-2.5 px-6">
                Learn more about this term
              </Link>
              <Link
                href="/games"
                className="px-6 py-2.5 border border-border text-text-secondary text-sm hover:text-[var(--cyber-cyan)] hover:border-border-hover transition-all"
                style={{
                  clipPath: "polygon(4px 0%, calc(100% - 4px) 0%, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 0% calc(100% - 4px), 0% 4px)",
                }}
              >
                Other Games
              </Link>
            </div>
          </div>
        )}
      </div>

      <CyberFooter />
    </div>
  );
}
