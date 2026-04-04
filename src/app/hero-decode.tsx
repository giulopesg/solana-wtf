"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const PERSONALITIES = [
  {
    id: "maid",
    name: "Maid-chan",
    emoji: "🎀",
    color: "#ff6b9d",
    shadow: "rgba(255,107,157,0.4)",
    bg: "linear-gradient(135deg, #ff6b9d, #c850c0)",
    shortDesc: "Kawaii",
  },
  {
    id: "degen",
    name: "Degen Sensei",
    emoji: "🦍",
    color: "#14F195",
    shadow: "rgba(20,241,149,0.4)",
    bg: "linear-gradient(135deg, #14F195, #0ea572)",
    shortDesc: "Based",
  },
  {
    id: "glados",
    name: "GLaDOS",
    emoji: "🤖",
    color: "#03E1FF",
    shadow: "rgba(3,225,255,0.4)",
    bg: "linear-gradient(135deg, #03E1FF, #0066ff)",
    shortDesc: "Savage",
  },
  {
    id: "dm",
    name: "DnD Master",
    emoji: "🐉",
    color: "#DC1FFF",
    shadow: "rgba(220,31,255,0.4)",
    bg: "linear-gradient(135deg, #DC1FFF, #9945ff)",
    shortDesc: "Epic",
  },
];

export default function HeroDecode() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [personality, setPersonality] = useState("degen");

  const handleDecode = () => {
    if (!text.trim()) return;
    const params = new URLSearchParams({
      term: text.trim(),
      personality,
    });
    router.push(`/decoder?${params.toString()}`);
  };

  return (
    <div className="mb-6">
      <div className="search-glow rounded-2xl p-2">
        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                handleDecode();
              }
            }}
            placeholder={`Paste your error, code, or just type a question...\n\ne.g. "Error: Account not initialized. Expected PDA derived from seeds..."\ne.g. "wtf is rent-exempt?"\ne.g. "difference between PDA and keypair"`}
            className="w-full bg-transparent text-text-primary text-sm px-5 pt-4 pb-3 rounded-xl resize-none outline-none placeholder:text-text-muted/60 min-h-[140px]"
            style={{ fontFamily: "var(--font-mono)" }}
          />
        </div>

        <div className="flex items-center justify-between px-3 pb-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-text-muted text-xs mr-1">Guide:</span>
            {PERSONALITIES.map((p) => {
              const isActive = p.id === personality;
              return (
                <button
                  key={p.id}
                  onClick={() => setPersonality(p.id)}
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
                  title={`${p.name} — ${p.shortDesc}`}
                >
                  <span className="text-lg">{p.emoji}</span>
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-surface-3 text-text-primary text-[10px] px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-border">
                    {p.name}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            onClick={handleDecode}
            disabled={!text.trim()}
            className="neon-btn text-sm py-2.5 px-8 flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
            Decode
          </button>
        </div>
      </div>
    </div>
  );
}
