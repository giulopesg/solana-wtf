import Link from "next/link";

const GAMES = [
  {
    id: "daily",
    name: "WTF Daily",
    icon: "❓",
    color: "#9945FF",
    desc: "Guess the term from a censored definition. New challenge every day.",
    borderClass: "neon-border-purple",
  },
  {
    id: "speedrun",
    name: "Speed Run",
    icon: "⚡",
    color: "#14F195",
    desc: "60 seconds on the clock. Select the correct term from 4 options. How many can you nail?",
    borderClass: "neon-border-green",
  },
  {
    id: "connections",
    name: "Connections",
    icon: "🔗",
    color: "#03E1FF",
    desc: "Find which terms are related. Group 16 terms into 4 groups of 4. Inspired by NYT Connections.",
    borderClass: "neon-border-blue",
  },
  {
    id: "translation",
    name: "Lost in Translation",
    icon: "🌎",
    color: "#DC1FFF",
    desc: "Read the PT-BR definition. Guess the English term. Test your multilingual Solana knowledge.",
    borderClass: "neon-border-magenta",
  },
  {
    id: "blitz",
    name: "Category Blitz",
    icon: "🏷️",
    color: "#00FFA3",
    desc: "A term appears. You pick the right category. Fast, accurate, no mercy.",
    borderClass: "neon-border-green",
  },
];

export default function GamesHub() {
  return (
    <div className="min-h-screen" style={{ background: "var(--bg-0)" }}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-4 border-b border-border">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sol-purple to-sol-green flex items-center justify-center">
            <span className="text-white" style={{ fontFamily: "var(--font-pixel)", fontSize: "8px" }}>W</span>
          </div>
          <span className="gradient-text text-lg font-bold tracking-tight">Solana WTF</span>
        </Link>
        <div className="flex items-center gap-5 text-sm">
          <Link href="/glossary" className="text-text-secondary hover:text-text-primary transition-colors">Glossary</Link>
          <Link href="/decoder" className="text-text-secondary hover:text-text-primary transition-colors">Decoder</Link>
          <span className="text-text-primary font-medium">Games</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-8 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold mb-3">
            <span className="gradient-text">Learn by playing</span>
          </h1>
          <p className="text-text-secondary text-sm">
            5 games to master Solana terminology. No boring flashcards. Just vibes and knowledge.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GAMES.map((g) => (
            <Link href={`/games/${g.id}`} key={g.id}>
              <div
                className={`${g.borderClass} rounded-2xl p-6 cursor-pointer transition-all duration-300 hover:translate-y-[-4px] h-full`}
                style={{
                  background: `linear-gradient(135deg, ${g.color}10, ${g.color}05)`,
                }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl flex-shrink-0"
                    style={{ background: `${g.color}15` }}
                  >
                    {g.icon}
                  </div>
                  <div>
                    <h2 className="font-bold text-base mb-1" style={{ color: g.color }}>
                      {g.name}
                    </h2>
                    <p className="text-text-secondary text-sm leading-relaxed">{g.desc}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
