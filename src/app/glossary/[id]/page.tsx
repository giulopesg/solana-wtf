import Link from "next/link";
import type { Metadata } from "next";
import {
  getAllTerms,
  getTerm,
  getRelatedTerms,
  CATEGORY_LABELS,
} from "@/lib/glossary";

/* ---------- Static generation ---------- */

export async function generateStaticParams() {
  return getAllTerms().map((t) => ({ id: t.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const term = getTerm(id);
  if (!term) return { title: "Term not found | Solana WTF" };

  const categoryLabel = CATEGORY_LABELS[term.category] ?? term.category;
  return {
    title: `${term.term} — ${categoryLabel} | Solana WTF`,
    description: term.definition.slice(0, 160),
  };
}

/* ---------- Category color mapping ---------- */

const CATEGORY_COLORS: Record<string, { color: string; border: string; bg: string }> = {
  "core-protocol": { color: "var(--sol-purple)", border: "rgba(153,69,255,0.35)", bg: "rgba(153,69,255,0.10)" },
  defi:            { color: "var(--sol-green)",  border: "rgba(20,241,149,0.35)",  bg: "rgba(20,241,149,0.10)" },
  "dev-tools":     { color: "var(--sol-blue)",   border: "rgba(3,225,255,0.35)",   bg: "rgba(3,225,255,0.10)" },
  security:        { color: "var(--sol-magenta)", border: "rgba(220,31,255,0.35)", bg: "rgba(220,31,255,0.10)" },
  network:         { color: "var(--sol-blue)",   border: "rgba(3,225,255,0.35)",   bg: "rgba(3,225,255,0.10)" },
  infrastructure:  { color: "var(--sol-green)",  border: "rgba(20,241,149,0.35)",  bg: "rgba(20,241,149,0.10)" },
  "token-ecosystem": { color: "#00ffa3",        border: "rgba(0,255,163,0.35)",   bg: "rgba(0,255,163,0.10)" },
  "solana-ecosystem": { color: "var(--sol-purple)", border: "rgba(153,69,255,0.35)", bg: "rgba(153,69,255,0.10)" },
  "programming-model": { color: "var(--sol-blue)", border: "rgba(3,225,255,0.35)", bg: "rgba(3,225,255,0.10)" },
  "programming-fundamentals": { color: "var(--sol-magenta)", border: "rgba(220,31,255,0.35)", bg: "rgba(220,31,255,0.10)" },
  "blockchain-general": { color: "var(--sol-purple)", border: "rgba(153,69,255,0.35)", bg: "rgba(153,69,255,0.10)" },
  web3:            { color: "#ff6b9d",           border: "rgba(255,107,157,0.35)", bg: "rgba(255,107,157,0.10)" },
  "ai-ml":         { color: "var(--sol-blue)",   border: "rgba(3,225,255,0.35)",   bg: "rgba(3,225,255,0.10)" },
  "zk-compression": { color: "var(--sol-magenta)", border: "rgba(220,31,255,0.35)", bg: "rgba(220,31,255,0.10)" },
};

function getCategoryStyle(category: string) {
  return CATEGORY_COLORS[category] ?? {
    color: "var(--sol-purple)",
    border: "rgba(153,69,255,0.35)",
    bg: "rgba(153,69,255,0.10)",
  };
}

/* ---------- Page component ---------- */

export default async function TermDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const term = getTerm(id);

  if (!term) {
    return <TermNotFound id={id} />;
  }

  const relatedTerms = getRelatedTerms(term.id);
  const categoryLabel = CATEGORY_LABELS[term.category] ?? term.category;
  const catStyle = getCategoryStyle(term.category);

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{ background: "var(--bg-0)" }}
    >
      {/* Ambient background orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="orb animate-pulse-glow"
          style={{
            width: 500,
            height: 500,
            background: catStyle.color,
            top: -200,
            left: "30%",
          }}
        />
        <div
          className="orb animate-pulse-glow"
          style={{
            width: 350,
            height: 350,
            background: "var(--sol-green)",
            bottom: "10%",
            right: "10%",
            animationDelay: "1.5s",
            opacity: 0.2,
          }}
        />
      </div>

      {/* Nav bar — matches home page */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sol-purple to-sol-green flex items-center justify-center">
              <span
                className="text-white"
                style={{ fontFamily: "var(--font-pixel)", fontSize: "8px" }}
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
            href="/games"
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            Games
          </Link>
          <div className="flex gap-1 ml-2">
            <button className="px-2.5 py-1 rounded-md bg-surface-2 text-xs text-text-primary">
              EN
            </button>
            <button className="px-2.5 py-1 rounded-md text-xs text-text-muted hover:text-text-primary transition-colors">
              PT
            </button>
            <button className="px-2.5 py-1 rounded-md text-xs text-text-muted hover:text-text-primary transition-colors">
              ES
            </button>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="relative z-10 px-8 pt-4 pb-20 max-w-4xl mx-auto">
        {/* Back link */}
        <Link
          href="/glossary"
          className="inline-flex items-center gap-2 text-sm text-text-muted hover:text-sol-purple transition-colors mb-6 group"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="transition-transform group-hover:-translate-x-1"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Glossary
        </Link>

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs mb-8"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <Link
            href="/glossary"
            className="text-text-muted hover:text-sol-purple transition-colors"
          >
            Glossary
          </Link>
          <span className="text-text-muted">/</span>
          <Link
            href={`/glossary?category=${term.category}`}
            className="transition-colors"
            style={{ color: catStyle.color }}
          >
            {categoryLabel}
          </Link>
          <span className="text-text-muted">/</span>
          <span className="text-text-primary">{term.term}</span>
        </nav>

        {/* Term header card */}
        <div className="glow-card p-8 md:p-10 mb-8" style={{ transform: "none" }}>
          {/* Category badge + pixel ID */}
          <div className="flex items-center gap-3 mb-5">
            <span
              className="px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                color: catStyle.color,
                background: catStyle.bg,
                border: `1px solid ${catStyle.border}`,
              }}
            >
              {categoryLabel}
            </span>
            <span
              className="pixel-badge"
              style={{
                borderColor: "var(--text-muted)",
                color: "var(--text-muted)",
              }}
            >
              {term.id}
            </span>
          </div>

          {/* Term name */}
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            <span className="gradient-text">{term.term}</span>
          </h1>

          {/* Aliases */}
          {term.aliases && term.aliases.length > 0 && (
            <div className="flex items-center flex-wrap gap-2 mb-6">
              <span
                className="text-xs uppercase tracking-wider"
                style={{
                  fontFamily: "var(--font-pixel)",
                  fontSize: "7px",
                  color: "var(--text-muted)",
                }}
              >
                Also known as
              </span>
              {term.aliases.map((alias) => (
                <span
                  key={alias}
                  className="px-3 py-1 rounded-full text-xs"
                  style={{
                    background: "var(--surface-2)",
                    color: "var(--text-secondary)",
                    border: "1px solid var(--border)",
                  }}
                >
                  {alias}
                </span>
              ))}
            </div>
          )}

          {/* Definition */}
          <div
            className="leading-[1.8] text-base md:text-lg max-w-[65ch]"
            style={{
              color: "var(--text-secondary)",
              fontFamily: "var(--font-sans)",
            }}
          >
            {term.definition}
          </div>

          {/* Decode CTA */}
          <div className="mt-8 flex items-center gap-4">
            <Link
              href={`/decoder?term=${term.id}`}
              className="neon-btn text-sm py-2.5 px-7 inline-flex items-center gap-2.5 no-underline"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              Decode this term
            </Link>
          </div>
        </div>

        {/* Related terms section */}
        {relatedTerms.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-lg font-semibold text-text-secondary">
                Related terms
              </h2>
              <span className="pixel-badge border-sol-purple text-sol-purple">
                {relatedTerms.length}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedTerms.map((related) => {
                const relCatStyle = getCategoryStyle(related.category);
                const relCatLabel =
                  CATEGORY_LABELS[related.category] ?? related.category;
                const shortDef =
                  related.definition.length > 120
                    ? related.definition.slice(0, 120).trimEnd() + "..."
                    : related.definition;

                return (
                  <Link
                    key={related.id}
                    href={`/glossary/${related.id}`}
                    className="block no-underline"
                  >
                    <div className="glow-card p-5 h-full">
                      {/* Category badge */}
                      <span
                        className="inline-block px-2.5 py-1 rounded-full text-[10px] font-medium mb-3"
                        style={{
                          color: relCatStyle.color,
                          background: relCatStyle.bg,
                          border: `1px solid ${relCatStyle.border}`,
                        }}
                      >
                        {relCatLabel}
                      </span>

                      {/* Term name */}
                      <h3 className="text-base font-semibold text-text-primary mb-2">
                        {related.term}
                      </h3>

                      {/* Short definition */}
                      <p
                        className="text-sm leading-relaxed"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {shortDef}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border px-8 py-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-sol-purple to-sol-green flex items-center justify-center">
              <span
                className="text-white"
                style={{ fontFamily: "var(--font-pixel)", fontSize: "5px" }}
              >
                W
              </span>
            </div>
            <span className="text-text-muted text-xs">
              Solana WTF — What The Fork?!
            </span>
          </div>
          <div className="text-text-muted text-xs">
            Built on{" "}
            <span className="text-sol-purple">@stbr/solana-glossary</span> —{" "}
            {getAllTerms().length} terms
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ---------- 404-like fallback ---------- */

function TermNotFound({ id }: { id: string }) {
  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col"
      style={{ background: "var(--bg-0)" }}
    >
      {/* Nav bar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sol-purple to-sol-green flex items-center justify-center">
              <span
                className="text-white"
                style={{ fontFamily: "var(--font-pixel)", fontSize: "8px" }}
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
            href="/games"
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            Games
          </Link>
        </div>
      </nav>

      {/* 404 content */}
      <div className="flex-1 flex items-center justify-center relative z-10">
        <div className="text-center max-w-md px-8">
          <div
            className="text-6xl font-bold mb-4 gradient-text"
            style={{ fontFamily: "var(--font-pixel)", fontSize: "32px" }}
          >
            404
          </div>
          <h1 className="text-2xl font-bold text-text-primary mb-3">
            WTF is{" "}
            <span
              className="text-sol-purple"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              &quot;{id}&quot;
            </span>
            ?
          </h1>
          <p className="text-text-muted text-sm mb-8 leading-relaxed">
            We couldn&apos;t find that term in our glossary. It might not exist
            yet, or you may have followed a broken link.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/glossary"
              className="neon-btn text-sm py-2.5 px-7 inline-flex items-center gap-2 no-underline"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Browse Glossary
            </Link>
            <Link
              href={`/decoder?term=${id}`}
              className="px-6 py-2.5 rounded-xl text-sm font-medium transition-all no-underline"
              style={{
                background: "var(--surface-2)",
                color: "var(--text-secondary)",
                border: "1px solid var(--border)",
              }}
            >
              Try the Decoder
            </Link>
          </div>
        </div>
      </div>

      {/* Ambient orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="orb animate-pulse-glow"
          style={{
            width: 400,
            height: 400,
            background: "var(--sol-magenta)",
            top: "20%",
            left: "40%",
            opacity: 0.15,
          }}
        />
      </div>
    </div>
  );
}
