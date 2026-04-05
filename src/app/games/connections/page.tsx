"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import CyberNav from "@/components/cyber-nav";
import CyberFooter from "@/components/cyber-footer";
import type { GlossaryTerm } from "@/lib/glossary-client";
import { recordGameResult } from "@/lib/unlocks";

interface Group {
  category: string;
  label: string;
  color: string;
  terms: GlossaryTerm[];
}

const GROUP_COLORS = ["#9945FF", "#14F195", "#03E1FF", "#DC1FFF"];
const GROUP_BORDERS = [
  "neon-border-purple",
  "neon-border-green",
  "neon-border-blue",
  "neon-border-magenta",
];

function buildGroups(terms: GlossaryTerm[]): Group[] {
  // Group terms by category, pick 4 categories with enough terms
  const byCat: Record<string, GlossaryTerm[]> = {};
  for (const t of terms) {
    if (!byCat[t.category]) byCat[t.category] = [];
    byCat[t.category].push(t);
  }

  const validCats = Object.entries(byCat)
    .filter(([, arr]) => arr.length >= 4)
    .sort(() => Math.random() - 0.5)
    .slice(0, 4);

  const categoryLabels: Record<string, string> = {
    "ai-ml": "AI & ML",
    "blockchain-general": "Blockchain",
    "core-protocol": "Core Protocol",
    defi: "DeFi",
    "dev-tools": "Dev Tools",
    infrastructure: "Infrastructure",
    network: "Network",
    "programming-fundamentals": "Programming",
    "programming-model": "Solana Programming",
    security: "Security",
    "solana-ecosystem": "Ecosystem",
    "token-ecosystem": "Tokens",
    web3: "Web3",
    "zk-compression": "ZK & Compression",
  };

  return validCats.map(([cat, arr], i) => ({
    category: cat,
    label: categoryLabels[cat] || cat,
    color: GROUP_COLORS[i],
    terms: arr.sort(() => Math.random() - 0.5).slice(0, 4),
  }));
}

type GameState = "playing" | "finished";

export default function ConnectionsGame() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [board, setBoard] = useState<GlossaryTerm[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [solvedGroups, setSolvedGroups] = useState<Group[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [gameState, setGameState] = useState<GameState>("playing");
  const [shakeWrong, setShakeWrong] = useState(false);
  const maxMistakes = 4;

  useEffect(() => {
    fetch("/api/games/terms?count=80")
      .then((r) => r.json())
      .then((terms: GlossaryTerm[]) => {
        const g = buildGroups(terms);
        setGroups(g);
        const allTerms = g.flatMap((gr) => gr.terms);
        setBoard(allTerms.sort(() => Math.random() - 0.5));
      });
  }, []);

  useEffect(() => {
    if (gameState === "finished") {
      recordGameResult("connections", solvedGroups.length);
    }
  }, [gameState, solvedGroups.length]);

  const toggleSelect = (termId: string) => {
    if (gameState === "finished") return;
    const next = new Set(selected);
    if (next.has(termId)) {
      next.delete(termId);
    } else if (next.size < 4) {
      next.add(termId);
    }
    setSelected(next);
  };

  const checkSolved = useCallback(
    (newSolved: Group[]) => {
      if (newSolved.length === 4) {
        setGameState("finished");
      } else if (mistakes >= maxMistakes) {
        setGameState("finished");
      }
    },
    [mistakes]
  );

  const submitGuess = () => {
    if (selected.size !== 4) return;

    const selectedIds = Array.from(selected);

    // Check if all 4 belong to the same group
    const matchingGroup = groups.find((g) => {
      const groupIds = g.terms.map((t) => t.id);
      return selectedIds.every((id) => groupIds.includes(id));
    });

    if (matchingGroup && !solvedGroups.find((g) => g.category === matchingGroup.category)) {
      const newSolved = [...solvedGroups, matchingGroup];
      setSolvedGroups(newSolved);
      setBoard((prev) => prev.filter((t) => !selectedIds.includes(t.id)));
      setSelected(new Set());
      checkSolved(newSolved);
    } else {
      setMistakes((m) => {
        const newM = m + 1;
        if (newM >= maxMistakes) setGameState("finished");
        return newM;
      });
      setShakeWrong(true);
      setTimeout(() => {
        setShakeWrong(false);
        setSelected(new Set());
      }, 600);
    }
  };

  const newGame = () => {
    fetch("/api/games/terms?count=80")
      .then((r) => r.json())
      .then((terms: GlossaryTerm[]) => {
        const g = buildGroups(terms);
        setGroups(g);
        setBoard(g.flatMap((gr) => gr.terms).sort(() => Math.random() - 0.5));
        setSelected(new Set());
        setSolvedGroups([]);
        setMistakes(0);
        setGameState("playing");
      });
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "var(--bg-0)" }}>
      <CyberNav backTo={{ href: "/games", label: "Games" }} />

      <div className="flex-1 max-w-2xl mx-auto px-4 sm:px-8 py-8 sm:py-12 w-full">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">&#128279;</div>
          <h1 className="text-3xl font-bold mb-2">
            <span className="gradient-text">Connections</span>
          </h1>
          <p className="text-text-muted text-sm">
            Group 16 terms into 4 groups of 4 by category.
          </p>
        </div>

        {/* Mistakes */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="text-text-muted text-xs">Mistakes:</span>
          {Array.from({ length: maxMistakes }).map((_, i) => (
            <div
              key={i}
              className="w-3 h-3"
              style={{
                background: i < mistakes ? "#FF4D4D" : "var(--surface-3)",
                boxShadow: i < mistakes ? "0 0 8px rgba(255,77,77,0.4)" : "none",
                clipPath: "polygon(2px 0%, calc(100% - 2px) 0%, 100% 2px, 100% calc(100% - 2px), calc(100% - 2px) 100%, 2px 100%, 0% calc(100% - 2px), 0% 2px)",
              }}
            />
          ))}
        </div>

        {/* Solved groups */}
        {solvedGroups.map((g, gi) => (
          <div
            key={g.category}
            className={`${GROUP_BORDERS[gi]} p-4 mb-3 text-center`}
            style={{ background: `${g.color}10`, clipPath: "polygon(8px 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 8px)" }}
          >
            <div className="font-bold text-sm mb-1" style={{ color: g.color }}>
              {g.label}
            </div>
            <div className="text-text-secondary text-xs">
              {g.terms.map((t) => t.term).join(" \u00B7 ")}
            </div>
          </div>
        ))}

        {/* Board */}
        {board.length > 0 && gameState === "playing" && (
          <>
            <div
              className={`grid grid-cols-4 gap-2 mb-6 ${shakeWrong ? "animate-[shake_0.3s_ease-in-out]" : ""}`}
            >
              {board.map((t) => (
                <button
                  key={t.id}
                  onClick={() => toggleSelect(t.id)}
                  className="p-3 text-center text-xs font-medium transition-all duration-200"
                  style={{
                    background: selected.has(t.id)
                      ? "rgba(153,69,255,0.2)"
                      : "var(--surface-1)",
                    border: `1px solid ${selected.has(t.id) ? "var(--sol-purple)" : "var(--border)"}`,
                    color: selected.has(t.id)
                      ? "var(--sol-purple)"
                      : "var(--text-primary)",
                    transform: selected.has(t.id) ? "scale(0.96)" : "scale(1)",
                    clipPath: "polygon(4px 0%, calc(100% - 4px) 0%, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 0% calc(100% - 4px), 0% 4px)",
                  }}
                >
                  {t.term.length > 20
                    ? t.term.slice(0, 18) + "\u2026"
                    : t.term}
                </button>
              ))}
            </div>

            <div className="flex justify-center gap-3">
              <button
                onClick={() => setSelected(new Set())}
                className="px-6 py-2 border border-border text-text-secondary text-sm hover:text-text-primary transition-colors"
                style={{
                  clipPath: "polygon(4px 0%, calc(100% - 4px) 0%, 100% 4px, 100% calc(100% - 4px), calc(100% - 4px) 100%, 4px 100%, 0% calc(100% - 4px), 0% 4px)",
                }}
              >
                Deselect All
              </button>
              <button
                onClick={submitGuess}
                disabled={selected.size !== 4}
                className="neon-btn text-sm py-2 px-8 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Submit ({selected.size}/4)
              </button>
            </div>
          </>
        )}

        {/* Finished */}
        {gameState === "finished" && (
          <div className="text-center mt-8">
            <div className="text-4xl mb-3">
              {solvedGroups.length === 4 ? "\uD83C\uDF89" : "\uD83D\uDE24"}
            </div>
            <h3 className="text-xl font-bold mb-2">
              {solvedGroups.length === 4 ? (
                <span className="text-sol-green">All groups found!</span>
              ) : (
                <span className="text-text-secondary">
                  {solvedGroups.length}/4 groups found
                </span>
              )}
            </h3>

            {/* Show unsolved groups */}
            {groups
              .filter((g) => !solvedGroups.find((s) => s.category === g.category))
              .map((g, gi) => (
                <div
                  key={g.category}
                  className="p-4 mb-2 text-center"
                  style={{
                    background: "var(--surface-1)",
                    border: "1px solid var(--border)",
                    clipPath: "polygon(8px 0%, calc(100% - 8px) 0%, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0% calc(100% - 8px), 0% 8px)",
                  }}
                >
                  <div className="font-bold text-sm mb-1 text-text-muted">
                    {g.label}
                  </div>
                  <div className="text-text-muted text-xs">
                    {g.terms.map((t) => t.term).join(" \u00B7 ")}
                  </div>
                </div>
              ))}

            <div className="flex gap-4 justify-center mt-6">
              <button onClick={newGame} className="neon-btn text-sm py-2.5 px-8">
                New Game
              </button>
              <Link
                href="/games"
                className="px-8 py-2.5 border border-border text-text-secondary text-sm hover:text-[var(--cyber-cyan)] hover:border-border-hover transition-all"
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

      <style jsx>{`
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-8px);
          }
          75% {
            transform: translateX(8px);
          }
        }
      `}</style>

      <CyberFooter />
    </div>
  );
}
