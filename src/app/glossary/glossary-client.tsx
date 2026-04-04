"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import type { GlossaryTerm } from "@/lib/glossary-client";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface LocaleData {
  en: GlossaryTerm[];
  pt: GlossaryTerm[];
  es: GlossaryTerm[];
}

interface GlossaryClientProps {
  localeData: LocaleData;
  categories: string[];
  categoryLabels: Record<string, string>;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const LOCALES = [
  { code: "en", label: "EN" },
  { code: "pt", label: "PT" },
  { code: "es", label: "ES" },
] as const;

type LocaleCode = (typeof LOCALES)[number]["code"];

/** Deterministic color for each category (cycles through accent colors). */
const CATEGORY_COLORS: Record<string, { border: string; text: string; bg: string }> = {
  "ai-ml":                     { border: "rgba(3,225,255,0.35)",   text: "#03e1ff", bg: "rgba(3,225,255,0.08)" },
  "blockchain-general":        { border: "rgba(153,69,255,0.35)",  text: "#9945ff", bg: "rgba(153,69,255,0.08)" },
  "core-protocol":             { border: "rgba(20,241,149,0.35)",  text: "#14f195", bg: "rgba(20,241,149,0.08)" },
  defi:                        { border: "rgba(255,107,157,0.35)", text: "#ff6b9d", bg: "rgba(255,107,157,0.08)" },
  "dev-tools":                 { border: "rgba(220,31,255,0.35)",  text: "#dc1fff", bg: "rgba(220,31,255,0.08)" },
  infrastructure:              { border: "rgba(3,225,255,0.35)",   text: "#03e1ff", bg: "rgba(3,225,255,0.08)" },
  network:                     { border: "rgba(20,241,149,0.35)",  text: "#14f195", bg: "rgba(20,241,149,0.08)" },
  "programming-fundamentals":  { border: "rgba(153,69,255,0.35)",  text: "#9945ff", bg: "rgba(153,69,255,0.08)" },
  "programming-model":         { border: "rgba(220,31,255,0.35)",  text: "#dc1fff", bg: "rgba(220,31,255,0.08)" },
  security:                    { border: "rgba(255,107,157,0.35)", text: "#ff6b9d", bg: "rgba(255,107,157,0.08)" },
  "solana-ecosystem":          { border: "rgba(20,241,149,0.35)",  text: "#14f195", bg: "rgba(20,241,149,0.08)" },
  "token-ecosystem":           { border: "rgba(3,225,255,0.35)",   text: "#03e1ff", bg: "rgba(3,225,255,0.08)" },
  web3:                        { border: "rgba(153,69,255,0.35)",  text: "#9945ff", bg: "rgba(153,69,255,0.08)" },
  "zk-compression":            { border: "rgba(220,31,255,0.35)",  text: "#dc1fff", bg: "rgba(220,31,255,0.08)" },
};

const DEFAULT_CAT_COLOR = { border: "rgba(153,69,255,0.35)", text: "#9945ff", bg: "rgba(153,69,255,0.08)" };

function catColor(category: string) {
  return CATEGORY_COLORS[category] ?? DEFAULT_CAT_COLOR;
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-text-muted flex-shrink-0"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

function LinkArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Term Card                                                          */
/* ------------------------------------------------------------------ */

function TermCard({
  term,
  categoryLabel,
}: {
  term: GlossaryTerm;
  categoryLabel: string;
}) {
  const colors = catColor(term.category);
  const truncatedDef =
    term.definition.length > 120
      ? term.definition.slice(0, 120).trimEnd() + "..."
      : term.definition;

  const relatedCount = term.related?.length ?? 0;

  return (
    <Link href={`/glossary/${term.id}`} className="block group outline-none">
      <div className="glow-card p-5 h-full flex flex-col">
        {/* Header: term name + arrow */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="text-text-primary font-semibold text-[15px] leading-snug group-hover:text-sol-purple transition-colors">
            {term.term}
          </h3>
          <LinkArrowIcon />
        </div>

        {/* Category badge */}
        <div className="mb-3">
          <span
            className="pixel-badge inline-block"
            style={{
              borderColor: colors.border,
              color: colors.text,
              background: colors.bg,
            }}
          >
            {categoryLabel}
          </span>
        </div>

        {/* Definition excerpt */}
        <p className="text-text-secondary text-[13px] leading-relaxed flex-1 mb-3">
          {truncatedDef}
        </p>

        {/* Footer meta */}
        <div className="flex items-center gap-3 pt-2 border-t border-border">
          {relatedCount > 0 && (
            <span className="text-text-muted text-[11px] flex items-center gap-1.5">
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
              {relatedCount} related
            </span>
          )}
          {term.aliases && term.aliases.length > 0 && (
            <span className="text-text-muted text-[11px]" style={{ fontFamily: "var(--font-mono)" }}>
              aka: {term.aliases.slice(0, 2).join(", ")}
              {term.aliases.length > 2 ? "..." : ""}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Client Component                                              */
/* ------------------------------------------------------------------ */

export default function GlossaryClient({
  localeData,
  categories,
  categoryLabels,
}: GlossaryClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [locale, setLocale] = useState<LocaleCode>("en");

  /* Current terms for the active locale */
  const allTerms = localeData[locale];

  /* Client-side search + filter */
  const filteredTerms = useMemo(() => {
    let results = allTerms;

    /* Category filter */
    if (activeCategory) {
      results = results.filter((t) => t.category === activeCategory);
    }

    /* Search filter */
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      results = results.filter(
        (t) =>
          t.term.toLowerCase().includes(q) ||
          t.definition.toLowerCase().includes(q) ||
          (t.aliases?.some((a) => a.toLowerCase().includes(q)) ?? false)
      );
    }

    return results;
  }, [allTerms, activeCategory, searchQuery]);

  /* Category counts (relative to search, not filter) */
  const categoryCounts = useMemo(() => {
    let base = allTerms;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      base = base.filter(
        (t) =>
          t.term.toLowerCase().includes(q) ||
          t.definition.toLowerCase().includes(q) ||
          (t.aliases?.some((a) => a.toLowerCase().includes(q)) ?? false)
      );
    }
    const counts: Record<string, number> = {};
    for (const t of base) {
      counts[t.category] = (counts[t.category] ?? 0) + 1;
    }
    return counts;
  }, [allTerms, searchQuery]);

  const handleCategoryClick = useCallback(
    (cat: string) => {
      setActiveCategory((prev) => (prev === cat ? null : cat));
    },
    []
  );

  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
  }, []);

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{ background: "var(--bg-0)" }}
    >
      {/* Ambient orbs */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="orb animate-pulse-glow"
          style={{
            width: 600,
            height: 600,
            background: "var(--sol-purple)",
            top: -200,
            left: "10%",
          }}
        />
        <div
          className="orb animate-pulse-glow"
          style={{
            width: 450,
            height: 450,
            background: "var(--sol-green)",
            top: -80,
            right: "15%",
            animationDelay: "1.5s",
          }}
        />
        <div
          className="orb animate-pulse-glow"
          style={{
            width: 300,
            height: 300,
            background: "var(--sol-blue)",
            bottom: "10%",
            left: "50%",
            animationDelay: "2.5s",
            opacity: 0.15,
          }}
        />
      </div>

      {/* ---------------------------------------------------------- */}
      {/*  Nav                                                        */}
      {/* ---------------------------------------------------------- */}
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
            className="text-text-primary font-medium transition-colors"
          >
            Glossary
          </Link>
          <Link
            href="/games"
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            Games
          </Link>

          {/* Language switcher */}
          <div className="flex gap-1 ml-2">
            {LOCALES.map((l) => (
              <button
                key={l.code}
                onClick={() => setLocale(l.code)}
                className={`px-2.5 py-1 rounded-md text-xs transition-colors ${
                  locale === l.code
                    ? "bg-surface-2 text-text-primary"
                    : "text-text-muted hover:text-text-primary"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* ---------------------------------------------------------- */}
      {/*  Page Header                                                */}
      {/* ---------------------------------------------------------- */}
      <section className="relative z-10 px-8 pt-6 pb-2 max-w-7xl mx-auto">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
              <span className="gradient-text">Glossary</span>
            </h1>
            <p className="text-text-secondary text-sm max-w-lg">
              Every Solana term, protocol, and concept -- explained without the BS.
              Search, filter, and actually learn something.
            </p>
          </div>
          <div className="hidden sm:block">
            <span
              className="pixel-badge border-sol-purple text-sol-purple"
              style={{ fontSize: "8px" }}
            >
              {allTerms.length} TERMS
            </span>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/*  Search Bar                                                 */}
      {/* ---------------------------------------------------------- */}
      <section className="relative z-10 px-8 pb-4 max-w-7xl mx-auto">
        <div className="search-glow flex items-center gap-3 px-5 py-3.5">
          <SearchIcon />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search terms, definitions, aliases..."
            className="flex-1 bg-transparent text-text-primary text-sm outline-none placeholder:text-text-muted/60"
            style={{ fontFamily: "var(--font-mono)" }}
          />
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="text-text-muted hover:text-text-primary transition-colors p-1"
              aria-label="Clear search"
            >
              <ClearIcon />
            </button>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/*  Category Pills                                             */}
      {/* ---------------------------------------------------------- */}
      <section className="relative z-10 px-8 pb-6 max-w-7xl mx-auto">
        <div className="flex flex-wrap gap-2.5">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            const count = categoryCounts[cat] ?? 0;
            return (
              <button
                key={cat}
                onClick={() => handleCategoryClick(cat)}
                className={`category-pill flex items-center gap-2 ${
                  isActive ? "active" : ""
                }`}
              >
                <span>{categoryLabels[cat] ?? cat}</span>
                <span
                  className="text-[10px] opacity-60"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {count}
                </span>
              </button>
            );
          })}
          {activeCategory && (
            <button
              onClick={() => setActiveCategory(null)}
              className="category-pill flex items-center gap-1.5 border-sol-pink text-sol-pink"
            >
              <ClearIcon />
              <span>Clear</span>
            </button>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/*  Results Count                                              */}
      {/* ---------------------------------------------------------- */}
      <section className="relative z-10 px-8 pb-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 text-xs text-text-muted">
          <span>
            Showing{" "}
            <span className="text-sol-green font-semibold">
              {filteredTerms.length}
            </span>{" "}
            {filteredTerms.length === 1 ? "term" : "terms"}
          </span>
          {activeCategory && (
            <>
              <span className="w-px h-3 bg-border" />
              <span>
                in{" "}
                <span className="text-sol-purple font-semibold">
                  {categoryLabels[activeCategory] ?? activeCategory}
                </span>
              </span>
            </>
          )}
          {searchQuery.trim() && (
            <>
              <span className="w-px h-3 bg-border" />
              <span>
                matching{" "}
                <span
                  className="text-sol-blue font-semibold"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  &quot;{searchQuery}&quot;
                </span>
              </span>
            </>
          )}
          {locale !== "en" && (
            <>
              <span className="w-px h-3 bg-border" />
              <span>
                locale:{" "}
                <span className="text-sol-pink font-semibold uppercase">
                  {locale}
                </span>
              </span>
            </>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------------- */}
      {/*  Term Cards Grid                                            */}
      {/* ---------------------------------------------------------- */}
      <section className="relative z-10 px-8 pb-20 max-w-7xl mx-auto">
        {filteredTerms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTerms.map((term) => (
              <TermCard
                key={term.id}
                term={term}
                categoryLabel={categoryLabels[term.category] ?? term.category}
              />
            ))}
          </div>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="text-5xl mb-4">
              {searchQuery ? "🔍" : "📭"}
            </div>
            <h3 className="text-text-primary font-semibold text-lg mb-2">
              {searchQuery ? "No terms found" : "No terms in this category"}
            </h3>
            <p className="text-text-secondary text-sm max-w-sm mb-6">
              {searchQuery
                ? `Nothing matches "${searchQuery}". Try a different search or clear the filters.`
                : "Try selecting a different category or clearing the filter."}
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setActiveCategory(null);
              }}
              className="neon-btn text-sm py-2.5 px-6"
            >
              Clear all filters
            </button>
          </div>
        )}
      </section>

      {/* ---------------------------------------------------------- */}
      {/*  Footer                                                     */}
      {/* ---------------------------------------------------------- */}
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
              Solana WTF -- What The Fork?!
            </span>
          </div>
          <div className="text-text-muted text-xs">
            Built on{" "}
            <span className="text-sol-purple">@stbr/solana-glossary</span> --{" "}
            {allTerms.length} terms
          </div>
        </div>
      </footer>
    </div>
  );
}
