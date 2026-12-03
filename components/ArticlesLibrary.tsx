"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import {
  ALL_BOOK_ENTRIES,
  BOOK1_ENTRIES,
  BOOK1_META,
  BOOK2_ENTRIES,
  BOOK2_META,
  BOOKS_META,
  getEntryExcerpt,
  type BookEntry,
  type BookMeta,
} from "@/data/articles";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Info,
  Minus,
  Plus,
  Quote,
  Search,
  X,
} from "lucide-react";

type BookFilter = "all" | "book1" | "book2";
type SectionFilter = "all" | "articles" | "quotes";

const PAGE_SIZE = 18;

const BOOK_STATS = {
  book1: {
    articles: BOOK1_ENTRIES.filter((e) => e.section === "articles").length,
    quotes: BOOK1_ENTRIES.filter((e) => e.section === "quotes").length,
    total: BOOK1_ENTRIES.length,
  },
  book2: {
    articles: BOOK2_ENTRIES.filter((e) => e.section === "articles").length,
    quotes: BOOK2_ENTRIES.filter((e) => e.section === "quotes").length,
    total: BOOK2_ENTRIES.length,
  },
};

function normalizeArabicForSearch(text: string): string {
  return text
    .replace(/[\u0640\u064B-\u065F\u0670]/g, "") // strip tatweel & tashkeel
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase();
}

export function ArticlesLibrary() {
  const t = useTranslations("programs_ui");
  const tSections = useTranslations("sections");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const ReadMoreArrow = isRtl ? ArrowLeft : ArrowRight;

  const [bookFilter, setBookFilter] = useState<BookFilter>("all");
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [activeEntry, setActiveEntry] = useState<BookEntry | null>(null);
  const [detailsBook, setDetailsBook] = useState<BookMeta | null>(null);
  const [fontScale, setFontScale] = useState<"base" | "lg" | "xl">("lg");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredEntries = useMemo(() => {
    const normalizedQuery = normalizeArabicForSearch(query.trim());
    return ALL_BOOK_ENTRIES.filter((entry) => {
      if (bookFilter !== "all" && entry.bookId !== bookFilter) return false;
      if (sectionFilter !== "all" && entry.section !== sectionFilter) return false;
      if (!normalizedQuery) return true;
      const hay = normalizeArabicForSearch(`${entry.title} ${entry.content}`);
      return hay.includes(normalizedQuery);
    });
  }, [bookFilter, sectionFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginatedEntries = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredEntries.slice(start, start + PAGE_SIZE);
  }, [filteredEntries, currentPage]);

  const activeIndex = useMemo(() => {
    if (!activeEntry) return -1;
    return filteredEntries.findIndex((e) => e.id === activeEntry.id);
  }, [activeEntry, filteredEntries]);

  useEffect(() => {
    setPage(1);
  }, [bookFilter, sectionFilter, query]);

  useEffect(() => {
    if (!activeEntry && !detailsBook) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveEntry(null);
        setDetailsBook(null);
      } else if (activeEntry && activeIndex !== -1) {
        if (e.key === "ArrowRight") {
          const targetIdx = isRtl ? activeIndex - 1 : activeIndex + 1;
          if (targetIdx >= 0 && targetIdx < filteredEntries.length) {
            setActiveEntry(filteredEntries[targetIdx]);
          }
        } else if (e.key === "ArrowLeft") {
          const targetIdx = isRtl ? activeIndex + 1 : activeIndex - 1;
          if (targetIdx >= 0 && targetIdx < filteredEntries.length) {
            setActiveEntry(filteredEntries[targetIdx]);
          }
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeEntry, detailsBook, activeIndex, filteredEntries, isRtl]);

  const handleCopy = async (entry: BookEntry) => {
    try {
      await navigator.clipboard.writeText(entry.content);
      setCopiedId(entry.id);
      setTimeout(() => setCopiedId((prev) => (prev === entry.id ? null : prev)), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const fontSizeClass =
    fontScale === "base"
      ? "text-base leading-8"
      : fontScale === "xl"
        ? "text-xl leading-10"
        : "text-lg leading-9";

  return (
    <div className="container py-16 md:py-20 px-4 max-w-7xl">
      {/* Page Header */}
      <div className="flex flex-col items-center text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          {tSections("programs_title")}
        </h1>
        <div className="w-20 h-1 bg-primary rounded-full mb-5" />
        <p className="text-muted-foreground text-base md:text-lg max-w-2xl" dir="rtl">
          {BOOK1_META.title} • {BOOK2_META.title} — {BOOK1_META.author}
        </p>
      </div>

      {/* Book Showcase Cards */}
      <div className="grid md:grid-cols-2 gap-6 mb-10">
        {[BOOK1_META, BOOK2_META].map((book) => {
          const stats = BOOK_STATS[book.id];
          const isSelected = bookFilter === book.id;
          return (
            <div
              key={book.id}
              dir="rtl"
              className={`rounded-2xl border p-6 transition-all duration-300 flex flex-col justify-between bg-card text-card-foreground shadow-sm hover:shadow-md ${
                isSelected ? "border-primary ring-2 ring-primary/20" : "border-border/70"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold leading-snug">{book.title}</h2>
                      <p className="text-sm text-muted-foreground">{book.author}</p>
                    </div>
                  </div>
                  {book.edition && (
                    <span className="text-xs font-medium bg-muted px-2.5 py-1 rounded-full text-muted-foreground shrink-0">
                      2024
                    </span>
                  )}
                </div>

                {book.subtitle && (
                  <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                    {book.subtitle}
                  </p>
                )}

                {book.id === "book1" && (
                  <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                    {book.edition} • {book.pagesCount} صفحة • {book.publisher}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 border-t border-border/50">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => {
                      setBookFilter(isSelected ? "all" : book.id);
                      setSectionFilter("articles");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>
                      {stats.articles} {t("articles_count")}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBookFilter(isSelected ? "all" : book.id);
                      setSectionFilter("quotes");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
                  >
                    <Quote className="w-3.5 h-3.5" />
                    <span>
                      {stats.quotes} {t("quotes_count")}
                    </span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {book.id === "book1" && (
                    <button
                      type="button"
                      onClick={() => setDetailsBook(book)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary px-2.5 py-1.5 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>{t("book_details")}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setBookFilter(isSelected ? "all" : book.id);
                      setSectionFilter("all");
                    }}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted hover:bg-muted/80 text-foreground"
                    }`}
                  >
                    {isSelected ? t("all_books") : `${stats.total}`}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-card border border-border/70 rounded-2xl p-4 md:p-5 mb-8 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          {/* Book Tabs */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: t("all_books") },
                { id: "book1", label: BOOK1_META.title },
                { id: "book2", label: BOOK2_META.title },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBookFilter(tab.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  bookFilter === tab.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Section Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: t("all_sections") },
                { id: "articles", label: t("articles_only") },
                { id: "quotes", label: t("quotes_only") },
              ] as const
            ).map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSectionFilter(sec.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs md:text-sm font-medium border transition-colors ${
                  sectionFilter === sec.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search + Count */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between pt-2 border-t border-border/50">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-muted-foreground absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search_placeholder")}
              dir={isRtl ? "rtl" : "auto"}
              className="w-full ps-10 pe-10 py-2.5 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t("clear_search")}
                className="absolute top-1/2 -translate-y-1/2 end-3 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="text-sm text-muted-foreground font-medium">
            {t("showing")}{" "}
            <span className="text-foreground font-bold">{paginatedEntries.length}</span>{" "}
            {t("of")}{" "}
            <span className="text-foreground font-bold">{filteredEntries.length}</span>
          </div>
        </div>
      </div>

      {/* Articles & Quotes Grid */}
      {paginatedEntries.length === 0 ? (
        <div className="bg-card border border-border/60 rounded-2xl p-12 text-center text-muted-foreground">
          {t("no_results")}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedEntries.map((entry) => {
            const book = BOOKS_META[entry.bookId];
            const isQuote = entry.section === "quotes";
            return (
              <article
                key={entry.id}
                dir="rtl"
                onClick={() => setActiveEntry(entry)}
                className={`group cursor-pointer rounded-2xl border p-6 transition-all duration-300 flex flex-col h-full hover:-translate-y-1 hover:shadow-lg ${
                  isQuote
                    ? "bg-muted/30 border-border/80 hover:border-primary/40"
                    : "bg-card text-card-foreground border-border/70 hover:border-primary/40"
                }`}
              >
                {/* Card Top Badges */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                    {isQuote ? (
                      <Quote className="w-3 h-3" />
                    ) : (
                      <FileText className="w-3 h-3" />
                    )}
                    <span>
                      {entry.bookId === "book1" ? "مقالات ومقولات" : "مقالات ومقولات 2"}
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                    {entry.page && (
                      <span className="bg-muted px-2 py-0.5 rounded-md">
                        ص {entry.page}
                      </span>
                    )}
                    {entry.number !== undefined && (
                      <span className="bg-muted px-2 py-0.5 rounded-md">
                        #{entry.number}
                      </span>
                    )}
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold mb-3 leading-snug group-hover:text-primary transition-colors line-clamp-2">
                  {entry.title}
                </h3>

                {/* Excerpt */}
                <p
                  className={`text-sm leading-relaxed flex-1 mb-5 ${
                    isQuote
                      ? "text-foreground/85 line-clamp-5"
                      : "text-muted-foreground line-clamp-4"
                  }`}
                >
                  {getEntryExcerpt(entry.content, isQuote ? 240 : 180)}
                </p>

                {/* Card Footer */}
                <div className="flex items-center justify-between pt-4 mt-auto border-t border-border/50">
                  <span className="text-xs text-muted-foreground">
                    {isQuote ? "مقولة" : "مقال"} • {book.author}
                  </span>
                  <span className="text-primary text-sm font-bold inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                    {t("read_article")}
                    <ReadMoreArrow className="w-4 h-4" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-12">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border bg-card text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors"
          >
            {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            <span>{t("prev")}</span>
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1)
            .filter(
              (p) =>
                p === 1 ||
                p === totalPages ||
                Math.abs(p - currentPage) <= 2
            )
            .reduce<(number | "ellipsis")[]>((acc, p, idx, arr) => {
              if (idx > 0 && p - arr[idx - 1] > 1) acc.push("ellipsis");
              acc.push(p);
              return acc;
            }, [])
            .map((item, idx) =>
              item === "ellipsis" ? (
                <span key={`e-${idx}`} className="px-2 text-muted-foreground">
                  ...
                </span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setPage(item);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`w-9 h-9 rounded-xl text-sm font-semibold transition-colors ${
                    currentPage === item
                      ? "bg-primary text-primary-foreground"
                      : "border bg-card hover:bg-muted"
                  }`}
                >
                  {item}
                </button>
              )
            )}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border bg-card text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors"
          >
            <span>{t("next")}</span>
            {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      )}

      {/* Full Article / Quote Reader Modal */}
      {activeEntry && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-6"
          onClick={() => setActiveEntry(null)}
        >
          <div
            className="bg-card text-card-foreground border border-border rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-border bg-muted/40">
              <div className="flex items-center gap-2 text-xs md:text-sm font-semibold text-primary" dir="rtl">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>{BOOKS_META[activeEntry.bookId].title}</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground">
                  {activeEntry.section === "quotes" ? "المقولات" : "المقالات"}
                </span>
                {activeEntry.page && (
                  <>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-muted-foreground">ص {activeEntry.page}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {/* Font Size Controls */}
                <button
                  type="button"
                  onClick={() =>
                    setFontScale((s) => (s === "xl" ? "lg" : "base"))
                  }
                  disabled={fontScale === "base"}
                  className="p-2 rounded-lg border bg-background hover:bg-muted disabled:opacity-40 transition-colors"
                  title="A-"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFontScale((s) => (s === "base" ? "lg" : "xl"))
                  }
                  disabled={fontScale === "xl"}
                  className="p-2 rounded-lg border bg-background hover:bg-muted disabled:opacity-40 transition-colors"
                  title="A+"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>

                {/* Copy Button */}
                <button
                  type="button"
                  onClick={() => handleCopy(activeEntry)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-background hover:bg-muted text-xs font-medium transition-colors"
                >
                  {copiedId === activeEntry.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{t("copied")}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{t("copy")}</span>
                    </>
                  )}
                </button>

                {/* Open Standalone */}
                <Link
                  href={`/programs/${activeEntry.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border bg-background hover:bg-muted text-xs font-medium transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t("open_page")}</span>
                </Link>

                {/* Close */}
                <button
                  type="button"
                  onClick={() => setActiveEntry(null)}
                  aria-label={t("close")}
                  className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8" dir="rtl">
              <h2 className="text-2xl md:text-3xl font-bold mb-6 leading-snug text-foreground">
                {activeEntry.title}
              </h2>
              <div className={`whitespace-pre-line text-foreground/90 text-justify ${fontSizeClass}`}>
                {activeEntry.content}
              </div>
            </div>

            {/* Modal Footer Prev / Next */}
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-border bg-muted/30">
              <button
                type="button"
                disabled={activeIndex <= 0}
                onClick={() => {
                  if (activeIndex > 0) setActiveEntry(filteredEntries[activeIndex - 1]);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border bg-background hover:bg-muted text-sm font-medium disabled:opacity-40 transition-colors"
              >
                {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                <span>{t("prev")}</span>
              </button>

              <span className="text-xs text-muted-foreground font-mono">
                {activeIndex + 1} / {filteredEntries.length}
              </span>

              <button
                type="button"
                disabled={activeIndex === -1 || activeIndex >= filteredEntries.length - 1}
                onClick={() => {
                  if (activeIndex >= 0 && activeIndex < filteredEntries.length - 1) {
                    setActiveEntry(filteredEntries[activeIndex + 1]);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border bg-background hover:bg-muted text-sm font-medium disabled:opacity-40 transition-colors"
              >
                <span>{t("next")}</span>
                {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Book 1 Publication Details & Introduction Modal */}
      {detailsBook && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-6"
          onClick={() => setDetailsBook(null)}
        >
          <div
            dir="rtl"
            className="bg-card text-card-foreground border border-border rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/40">
              <div className="flex items-center gap-2.5 font-bold text-lg">
                <BookOpen className="w-5 h-5 text-primary" />
                <span>{detailsBook.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setDetailsBook(null)}
                aria-label={t("close")}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6 space-y-6 text-sm md:text-base leading-relaxed">
              {/* Publication Info */}
              <div className="rounded-xl border bg-muted/30 p-5 space-y-2">
                <h3 className="font-bold text-base mb-3 text-primary">
                  {t("publication_info")}
                </h3>
                <div className="grid sm:grid-cols-2 gap-2 text-sm">
                  <p><span className="font-semibold">عنوان الكتاب:</span> {detailsBook.title}</p>
                  <p><span className="font-semibold">تأليف:</span> {detailsBook.author}</p>
                  {detailsBook.classification && (
                    <p><span className="font-semibold">التصنيف:</span> {detailsBook.classification}</p>
                  )}
                  {detailsBook.pagesCount && (
                    <p><span className="font-semibold">عدد الصفحات:</span> {detailsBook.pagesCount}</p>
                  )}
                  {detailsBook.edition && (
                    <p><span className="font-semibold">الطبعة:</span> {detailsBook.edition}</p>
                  )}
                  {detailsBook.depositNumber && (
                    <p><span className="font-semibold">رقم الإيداع:</span> {detailsBook.depositNumber}</p>
                  )}
                  {detailsBook.isbn && (
                    <p className="sm:col-span-2"><span className="font-semibold">الترقيم الدولي:</span> {detailsBook.isbn}</p>
                  )}
                  {detailsBook.coverDesign && (
                    <p><span className="font-semibold">تصميم الغلاف:</span> {detailsBook.coverDesign}</p>
                  )}
                  {detailsBook.artDirection && (
                    <p><span className="font-semibold">الإخراج الفني:</span> {detailsBook.artDirection}</p>
                  )}
                  {detailsBook.revision && (
                    <p><span className="font-semibold">المراجعة:</span> {detailsBook.revision}</p>
                  )}
                  {detailsBook.supervision && (
                    <p><span className="font-semibold">الإشراف العام:</span> {detailsBook.supervision}</p>
                  )}
                </div>

                {detailsBook.publisher && (
                  <div className="pt-3 mt-3 border-t border-border/50 text-xs text-muted-foreground space-y-1">
                    <p className="font-semibold text-foreground">
                      {detailsBook.publisher} — {detailsBook.publisherGroup}
                    </p>
                    {detailsBook.publisherAddresses?.map((addr, i) => (
                      <p key={i}>{addr}</p>
                    ))}
                    <p>
                      البريد الإلكتروني: {detailsBook.publisherEmail} • تليفون / واتس اب: {detailsBook.publisherPhone}
                    </p>
                    {detailsBook.disclaimer && <p className="pt-1">{detailsBook.disclaimer}</p>}
                  </div>
                )}
              </div>

              {/* Introduction */}
              {detailsBook.introduction && (
                <div>
                  <h3 className="font-bold text-lg mb-2 text-primary">
                    {t("introduction")}
                  </h3>
                  <p className="whitespace-pre-line leading-loose text-foreground/90">
                    {detailsBook.introduction}
                  </p>
                </div>
              )}

              {/* About Author */}
              {detailsBook.aboutAuthor && (
                <div className="pt-4 border-t border-border">
                  <h3 className="font-bold text-lg mb-2 text-primary">
                    {t("about_author")}
                  </h3>
                  <p className="whitespace-pre-line leading-loose text-foreground/90">
                    {detailsBook.aboutAuthor}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
