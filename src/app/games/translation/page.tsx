"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { GlossaryTerm } from "@/lib/glossary-client";

interface TranslationPair {
  ptTerm: GlossaryTerm;
  enTerm: GlossaryTerm;
  options: string[];
  correctIndex: number;
}

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function LostInTranslation() {
  const [enTerms, setEnTerms] = useState<GlossaryTerm[]>([]);
  const [ptTerms, setPtTerms] = useState<GlossaryTerm[]>([]);
  const [pairs, setPairs] = useState<TranslationPair[]>([]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const maxRounds = 10;

  useEffect(() => {
    Promise.all([
      fetch("/api/games/terms?count=50").then((r) => r.json()),
      fetch("/api/games/terms?count=50&locale=pt").then((r) => r.json()),
    ]).then(([en, pt]: [GlossaryTerm[], GlossaryTerm[]]) => {
      setEnTerms(en);
      setPtTerms(pt);

      // Find terms that have different definitions in PT vs EN
      const matched: TranslationPair[] = [];
      for (const ptT of pt) {
        const enT = en.find((e) => e.id === ptT.id);
        if (enT && ptT.definition !== enT.definition) {
          const others = shuffleArray(en.filter((e) => e.id !== enT.id)).slice(0, 3);
          const options = shuffleArray([enT, ...others].map((t) => t.term));
          matched.push({
            ptTerm: ptT,
            enTerm: enT,
            options,
            correctIndex: options.indexOf(enT.term),
          });
        }
      }

      setPairs(shuffleArray(matched).slice(0, maxRounds));
    });
  }, []);

  const handleAnswer = (index: number) => {
    if (selected !== null) return;
    setSelected(index);
    const correct = index === pairs[current].correctIndex;
    setIsCorrect(correct);
    if (correct) setScore((s) => s + 1);
    setTotal((t) => t + 1);

    setTimeout(() => {
      if (current + 1 >= pairs.length) {
        setGameOver(true);
      } else {
        setCurrent((c) => c + 1);
        setSelected(null);
        setIsCorrect(null);
      }
    }, 800);
  };

  const restart = () => {
    const matched: TranslationPair[] = [];
    for (const ptT of ptTerms) {
      const enT = enTerms.find((e) => e.id === ptT.id);
      if (enT && ptT.definition !== enT.definition) {
        const others = shuffleArray(enTerms.filter((e) => e.id !== enT.id)).slice(0, 3);
        const options = shuffleArray([enT, ...others].map((t) => t.term));
        matched.push({
          ptTerm: ptT,
          enTerm: enT,
          options,
          correctIndex: options.indexOf(enT.term),
        });
      }
    }
    setPairs(shuffleArray(matched).slice(0, maxRounds));
    setCurrent(0);
    setScore(0);
    setTotal(0);
    setSelected(null);
    setIsCorrect(null);
    setGameOver(false);
  };

  if (pairs.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-0)" }}>
        <div className="text-text-muted">Loading translations...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-0)" }}>
      <nav className="flex items-center justify-between px-8 py-4 border-b border-border">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sol-purple to-sol-green flex items-center justify-center">
            <span className="text-white" style={{ fontFamily: "var(--font-pixel)", fontSize: "8px" }}>W</span>
          </div>
          <span className="gradient-text text-lg font-bold tracking-tight">Solana WTF</span>
        </Link>
        <Link href="/games" className="text-text-secondary hover:text-text-primary transition-colors text-sm">
          ← Back to Games
        </Link>
      </nav>

      <div className="max-w-2xl mx-auto px-8 py-12">
        {!gameOver ? (
          <>
            <div className="text-center mb-8">
              <div className="text-5xl mb-4">🌎</div>
              <h1 className="text-2xl font-bold mb-2">
                <span className="gradient-text">Lost in Translation</span>
              </h1>
              <div className="flex items-center justify-center gap-4 text-sm">
                <span className="text-sol-green font-bold">{score}</span>
                <span className="text-text-muted">correct</span>
                <span className="text-text-muted">·</span>
                <span className="text-text-secondary">{current + 1}/{pairs.length}</span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1 rounded-full bg-surface-2 mb-8 overflow-hidden">
              <div
                className="h-full rounded-full bg-sol-magenta transition-all duration-500"
                style={{ width: `${((current + 1) / pairs.length) * 100}%` }}
              />
            </div>

            {/* PT-BR definition */}
            <div className="glow-card p-6 mb-6 neon-border-magenta">
              <div className="flex items-center gap-2 mb-3">
                <span className="pixel-badge border-sol-magenta text-sol-magenta">PT-BR</span>
                <span className="text-text-muted text-xs">What English term matches this definition?</span>
              </div>
              <p className="text-text-primary text-sm leading-relaxed">
                {pairs[current].ptTerm.definition}
              </p>
            </div>

            {/* Options */}
            <div className="grid grid-cols-2 gap-3">
              {pairs[current].options.map((opt, i) => {
                let bg = "var(--surface-1)";
                let border = "var(--border)";
                let color = "var(--text-primary)";

                if (selected !== null) {
                  if (i === pairs[current].correctIndex) {
                    bg = "rgba(20,241,149,0.1)";
                    border = "var(--sol-green)";
                    color = "var(--sol-green)";
                  } else if (i === selected && !isCorrect) {
                    bg = "rgba(255,77,77,0.1)";
                    border = "#FF4D4D";
                    color = "#FF4D4D";
                  }
                }

                return (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    disabled={selected !== null}
                    className="p-4 rounded-xl text-left text-sm font-medium transition-all duration-200 hover:translate-y-[-2px] disabled:hover:translate-y-0"
                    style={{ background: bg, border: `1px solid ${border}`, color }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          /* Results */
          <div className="text-center">
            <div className="text-6xl mb-4">
              {score >= 8 ? "🏆" : score >= 5 ? "🌟" : "💪"}
            </div>
            <h2 className="text-3xl font-bold mb-2">
              <span className="gradient-text">{score}/{total}</span>
            </h2>
            <p className="text-text-secondary mb-8">translations nailed</p>

            <div className="flex gap-4 justify-center">
              <button onClick={restart} className="neon-btn text-sm py-2.5 px-8">
                Play Again
              </button>
              <Link
                href="/games"
                className="px-8 py-2.5 rounded-xl border border-border text-text-secondary text-sm hover:text-text-primary hover:border-border-hover transition-all"
              >
                Other Games
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
