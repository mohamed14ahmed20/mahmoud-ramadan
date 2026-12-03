import { BOOK1_ENTRIES, BOOK1_META, type BookEntry, type BookMeta } from "./articles-book1";
import { BOOK2_ENTRIES, BOOK2_META } from "./articles-book2";

export type { BookEntry, BookMeta };
export { BOOK1_META, BOOK2_META, BOOK1_ENTRIES, BOOK2_ENTRIES };

export const BOOKS_META: Record<"book1" | "book2", BookMeta> = {
  book1: BOOK1_META,
  book2: BOOK2_META,
};

export const ALL_BOOK_ENTRIES: BookEntry[] = [...BOOK1_ENTRIES, ...BOOK2_ENTRIES];

export function getBookEntryById(id: string): BookEntry | undefined {
  return ALL_BOOK_ENTRIES.find((entry) => entry.id === id);
}

export function getAdjacentBookEntries(id: string): {
  prev?: BookEntry;
  next?: BookEntry;
} {
  const idx = ALL_BOOK_ENTRIES.findIndex((entry) => entry.id === id);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? ALL_BOOK_ENTRIES[idx - 1] : undefined,
    next: idx < ALL_BOOK_ENTRIES.length - 1 ? ALL_BOOK_ENTRIES[idx + 1] : undefined,
  };
}

export function getEntryExcerpt(content: string, maxLength = 160): string {
  const cleaned = content.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength).trim()}...`;
}
