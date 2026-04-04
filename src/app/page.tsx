import Link from "next/link";
import { getAllTerms, getCategories, CATEGORY_LABELS } from "@/lib/glossary";
import HeroDecode from "./hero-decode";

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

const GAMES = [
  {
    id: "daily",
    name: "WTF Daily",
    icon: "❓",
    color: "#9945FF",
    desc: "Guess the term from a censored definition",
  },
  {
    id: "speedrun",
    name: "Speed Run",
    icon: "⚡",
    color: "#14F195",
    desc: "60s. Select the right term. Go.",
  },
  {
    id: "connections",
    name: "Connections",
    icon: "🔗",
    color: "#03E1FF",
    desc: "Group terms by their relationships",
  },
  {
    id: "translation",
    name: "Lost in Translation",
    icon: "🌎",
    color: "#DC1FFF",
    desc: "PT-BR definition → English term",
  },
  {
    id: "blitz",
    name: "Category Blitz",
    icon: "🏷️",
    color: "#00FFA3",
    desc: "Sort terms into categories. Fast.",
  },
];

export default function Home() {
  const totalTerms = getAllTerms().length;
  const categories = getCategories();

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: "var(--bg-0)" }}>
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="orb animate-pulse-glow"
          style={{
            width: 600,
            height: 600,
            background: "var(--sol-purple)",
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

      {/* Nav — minimal */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sol-purple to-sol-green flex items-center justify-center">
            <span className="text-white" style={{ fontFamily: "var(--font-pixel)", fontSize: "8px" }}>
              W
            </span>
          </div>
          <span className="gradient-text text-lg font-bold tracking-tight">Solana WTF</span>
        </div>
        <div className="flex items-center gap-5 text-sm">
          <Link href="/glossary" className="text-text-secondary hover:text-text-primary transition-colors">
            Glossary
          </Link>
          <Link href="/games" className="text-text-secondary hover:text-text-primary transition-colors">
            Games
          </Link>
          <div className="flex gap-1 ml-2">
            <button className="px-2.5 py-1 rounded-md bg-surface-2 text-xs text-text-primary">EN</button>
            <button className="px-2.5 py-1 rounded-md text-xs text-text-muted hover:text-text-primary transition-colors">PT</button>
            <button className="px-2.5 py-1 rounded-md text-xs text-text-muted hover:text-text-primary transition-colors">ES</button>
          </div>
        </div>
      </nav>

      {/* ============================================ */}
      {/* HERO — The decode bar IS the product         */}
      {/* ============================================ */}
      <section className="relative z-10 px-8 pt-8 pb-16 max-w-7xl mx-auto">
        <div className="flex items-start gap-12 lg:gap-16">
          {/* Left column — The tool */}
          <div className="flex-1 max-w-2xl pt-4">
            {/* Tagline */}
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-[1] mb-4">
              <span className="gradient-text">WTF</span>{" "}
              <span className="text-text-primary">is that</span>
              <span className="text-sol-purple">?</span>
            </h1>
            <p className="text-text-secondary text-base mb-8 max-w-md">
              Paste any Solana error, code, transaction, or term.
              <br />
              Get it explained. Instantly.
            </p>

            {/* === THE DECODE BAR — main CTA === */}
            <HeroDecode />

            {/* Quick stats — subtle, not dominant */}
            <div className="flex items-center gap-6 text-xs text-text-muted">
              <span>
                <span className="text-sol-purple font-semibold">{totalTerms}</span> terms
              </span>
              <span className="w-px h-3 bg-border" />
              <span>
                <span className="text-sol-green font-semibold">{categories.length}</span> categories
              </span>
              <span className="w-px h-3 bg-border" />
              <span>
                <span className="text-sol-blue font-semibold">3</span> languages
              </span>
              <span className="w-px h-3 bg-border" />
              <span>
                <span className="text-sol-pink font-semibold">4</span> AI guides
              </span>
            </div>
          </div>

          {/* Right column — Hero illustration */}
          <div className="hidden lg:flex flex-shrink-0 w-[440px] h-[440px] relative">
            {/*
              IMAGE PLACEHOLDER — Hero Illustration
              =====================================
              DESCRIPTION FOR AI IMAGE GENERATION:

              A stylized, semi-anime illustration of a developer character
              sitting at a desk with a glowing terminal screen. The screen
              shows cryptic Solana error messages in green/purple text.
              The character has a confused/frustrated expression with a
              "?!" above their head.

              Around the character, 4 small floating spirit companions
              hover — each representing a personality:
              - A tiny pink maid character with a ribbon (Maid-chan)
              - A green gorilla with sunglasses (Degen Sensei)
              - A cyan robot eye/orb (GLaDOS)
              - A purple dragon with a d20 die (DnD Master)

              Style: Semi-flat illustration with neon glow effects.
              Color palette: Deep navy background (#0b0d1a),
              with purple (#9945FF), green (#14F195), cyan (#03E1FF),
              and magenta (#DC1FFF) as accent colors.
              Mood: Playful but techy. Anime-influenced but not full anime.
              The character should feel approachable, not intimidating.

              Aspect ratio: Square (1:1), 880x880px for retina.
              Format: PNG with transparency or dark bg matching #0b0d1a.
            */}
            <div
              className="absolute inset-0 rounded-3xl flex flex-col items-center justify-center animate-float"
              style={{
                background: "linear-gradient(135deg, rgba(153,69,255,0.08), rgba(20,241,149,0.05))",
                border: "1px solid rgba(153,69,255,0.12)",
              }}
            >
              <div className="text-7xl mb-3">🖥️</div>
              <div className="text-text-muted text-center px-8">
                <div style={{ fontFamily: "var(--font-pixel)", fontSize: "8px" }} className="mb-2 text-sol-purple">
                  HERO ILLUSTRATION
                </div>
                <div className="text-[11px] leading-relaxed text-text-muted/70">
                  Dev at terminal with floating guide companions.
                  <br />
                  AI-generated art goes here.
                </div>
              </div>
            </div>

            {/* Floating companions */}
            {PERSONALITIES.map((p, i) => {
              const positions = [
                { top: "5%", left: "-8%" },
                { top: "15%", right: "-8%" },
                { bottom: "25%", left: "-5%" },
                { bottom: "10%", right: "-5%" },
              ];
              return (
                <div
                  key={p.id}
                  className="absolute w-12 h-12 rounded-full flex items-center justify-center text-xl animate-float"
                  style={{
                    ...positions[i],
                    background: p.bg,
                    boxShadow: `0 0 24px ${p.shadow}`,
                    animationDelay: `${i * 0.6}s`,
                  } as React.CSSProperties}
                >
                  {p.emoji}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================ */}
      {/* CATEGORIES — visible, not buried             */}
      {/* ============================================ */}
      <section className="relative z-10 px-8 pb-12 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-5">
          <h2 className="text-base font-semibold text-text-secondary">Browse by category</h2>
          <span className="pixel-badge border-sol-blue text-sol-blue">{categories.length}</span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {categories.map((cat) => (
            <Link href={`/glossary?category=${cat}`} key={cat}>
              <span className="category-pill">{CATEGORY_LABELS[cat] || cat}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ============================================ */}
      {/* GAMES — secondary, discovered after decode   */}
      {/* ============================================ */}
      <section className="relative z-10 px-8 pb-20 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-5">
          <h2 className="text-base font-semibold text-text-secondary">Learn by playing</h2>
          <span className="pixel-badge border-sol-green text-sol-green">5 GAMES</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {GAMES.map((g) => (
            <Link href={`/games/${g.id}`} key={g.id}>
              <div
                className="rounded-2xl p-4 cursor-pointer transition-all duration-300 hover:translate-y-[-4px] group"
                style={{
                  background: `linear-gradient(135deg, ${g.color}12, ${g.color}06)`,
                  border: `1px solid ${g.color}20`,
                }}
              >
                {/*
                  IMAGE PLACEHOLDER — Game Thumbnail
                  ===================================
                  DESCRIPTIONS FOR AI IMAGE GENERATION:

                  WTF Daily: A pixel-art question mark block (like Mario's "?" block)
                  glowing purple, with censored text floating around it.
                  Style: pixel art, neon glow, 400x240px.

                  Speed Run: A pixel-art stopwatch/timer exploding with energy,
                  green lightning bolts, speed lines radiating outward.
                  Style: pixel art, neon glow, 400x240px.

                  Connections: A pixel-art neural network / constellation map
                  with glowing cyan nodes connected by lines, some pulsing.
                  Style: pixel art, neon glow, 400x240px.

                  Lost in Translation: A pixel-art globe split in half —
                  one side shows "PT" in magenta, the other "EN" in green,
                  with letters floating between them.
                  Style: pixel art, neon glow, 400x240px.

                  Category Blitz: Pixel-art sorting bins/folders with colored
                  labels flying into them at speed, green motion trails.
                  Style: pixel art, neon glow, 400x240px.
                */}
                <div
                  className="h-20 rounded-xl flex items-center justify-center mb-3 relative"
                  style={{ background: `${g.color}10` }}
                >
                  <span className="text-3xl group-hover:scale-110 transition-transform duration-300">
                    {g.icon}
                  </span>
                  <div
                    className="absolute bottom-1 right-2"
                    style={{ fontFamily: "var(--font-pixel)", fontSize: "5px", color: `${g.color}60` }}
                  >
                    GAME ART
                  </div>
                </div>
                <h3 className="font-semibold text-xs mb-1" style={{ color: g.color }}>
                  {g.name}
                </h3>
                <p className="text-text-muted text-[11px] leading-relaxed">{g.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Footer — minimal */}
      <footer className="relative z-10 border-t border-border px-8 py-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-sol-purple to-sol-green flex items-center justify-center">
              <span className="text-white" style={{ fontFamily: "var(--font-pixel)", fontSize: "5px" }}>
                W
              </span>
            </div>
            <span className="text-text-muted text-xs">Solana WTF — What The Fork?!</span>
          </div>
          <div className="text-text-muted text-xs">
            Built on <span className="text-sol-purple">@stbr/solana-glossary</span> — {totalTerms} terms
          </div>
        </div>
      </footer>
    </div>
  );
}
