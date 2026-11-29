// Pure save-planning and caret insertion rules for components/Composer.tsx.
import { addSection, headingParent, sectionForPage, setStartPage } from '@/lib/outline';
import { pagesPerBlock, takePageToken } from '@/lib/page-token';
import { countBlocks, dropMarkers, splitBlocks, splitMarked, type Block } from '@/lib/paste';
import type { QuoteInput } from '@/lib/repo';
import { tidy } from '@/lib/typo';
import { dupKey } from '@/lib/vi';
import type { BookRow, QuoteKind, QuoteRow, Section } from '@/types/legi';

export interface ComposerWritePlan {
  inputs: QuoteInput[];
  moves: { quote: QuoteRow; sectionId: string | null }[];
  sections: Section[];
  finalSectionId: string | null;
  topPage: number | null;
  bookPatch: Partial<BookRow>;
  addedSectionIds: string[];
}

export function planComposerWrite(opts: {
  book: BookRow | null;
  sections: Section[];
  liveQuotes: QuoteRow[];
  blocks: Block[];
  pageNum: number | null;
  cleanNote: string;
  baseSectionId: string | null;
  kind: QuoteKind;
  pasted: boolean;
  pages?: (number | null)[];
}): ComposerWritePlan {
  const { book, sections, liveQuotes, blocks, pageNum, cleanNote, baseSectionId, kind, pasted, pages } = opts;
  let secs: Section[] = sections;
  let sectionId = baseSectionId;
  const open: { depth: number; id: string }[] = [];
  let unpaged: string[] = [];
  const inputs: QuoteInput[] = [];
  const moves: { quote: QuoteRow; sectionId: string | null }[] = [];
  const have = new Map<string, QuoteRow[]>();

  if (book && blocks.length > 1) {
    for (const q of liveQuotes) {
      if (q.bookId !== book.id) continue;
      const key = dupKey(q.text);
      have.set(key, [...(have.get(key) ?? []), q]);
    }
  }

  for (const [i, b] of blocks.entries()) {
    if (b.type === 'heading') {
      if (!book) continue;
      const res = addSection(secs, b.title, headingParent(open, b.depth, baseSectionId));
      secs = res.sections;
      open.push({ depth: b.depth, id: res.id });
      unpaged.push(res.id);
      sectionId = res.id;
      continue;
    }
    const quotePage = pages ? pages[i] : pageNum;
    if (quotePage && unpaged.length > 0) {
      for (const id of unpaged) secs = setStartPage(secs, id, quotePage);
      unpaged = [];
    }
    const old = have.get(dupKey(b.text))?.shift();
    if (old) {
      moves.push({ quote: old, sectionId });
      continue;
    }
    inputs.push({
      bookId: book?.id ?? null,
      sectionId: book ? sectionId : null,
      kind: b.kind ?? kind,
      text: b.text,
      note: b.note ?? '',
      page: quotePage,
      source: pasted ? 'paste' : 'typed',
    });
  }

  if (inputs.length > 0 && cleanNote) inputs[inputs.length - 1].note = cleanNote;
  const topPage = pages ? Math.max(0, ...pages.map((p) => p ?? 0)) || pageNum : pageNum;

  const bookPatch: Partial<BookRow> = {};
  if (book) {
    if (secs !== sections) bookPatch.sections = secs;
    if (topPage && (!book.currentPage || topPage > book.currentPage)) bookPatch.currentPage = topPage;
  }
  const addedSectionIds = secs.filter((s) => !sections.some((o) => o.id === s.id)).map((s) => s.id);

  return {
    inputs,
    moves,
    sections: secs,
    finalSectionId: sectionId,
    topPage,
    bookPatch,
    addedSectionIds,
  };
}

export interface CommitResolution {
  blocks: Block[];
  pageNum: number | null;
  cleanNote: string;
  baseSectionId: string | null;
  pages?: (number | null)[];
  clearManual: boolean;
}

export function resolveComposerCommit(opts: {
  text: string;
  note: string;
  page: string;
  marked: boolean;
  splitOn: boolean;
  sections: Section[];
  validCtx: string | null;
  storedCtx: string | null;
}): CommitResolution | null {
  const { text, note, page, marked, splitOn, sections, validCtx, storedCtx } = opts;
  const field = Number(page) > 0 ? Math.min(20000, Math.floor(Number(page))) : null;

  if (marked) {
    const all = tidy(text.trimEnd());
    if (splitOn) {
      const per = splitMarked(all, field);
      if (per.blocks.length === 0) return null;
      return { blocks: per.blocks, pageNum: field, cleanNote: tidy(note), baseSectionId: validCtx, pages: per.pages, clearManual: false };
    }
    const dropped = dropMarkers(all);
    if (!dropped) return null;
    const resolvedPage = splitMarked(all, field).pages.find((p) => p !== null) ?? field;
    return { blocks: [{ type: 'quote', text: dropped }], pageNum: resolvedPage, cleanNote: tidy(note), baseSectionId: validCtx, clearManual: false };
  }

  const token = takePageToken(text.trimEnd());
  const pageNum = token.page ?? field;
  const clean = tidy(token.text);
  const cleanNote = tidy(note);
  if (!clean) return null;

  const blocks = splitBlocks(clean);
  const { quotes, headings } = countBlocks(blocks);
  const clearManual = Boolean(token.page);
  const baseSectionId = token.page ? (sectionForPage(sections, token.page) ?? storedCtx) : validCtx;

  if (splitOn && (quotes > 1 || headings > 0)) {
    const per = pagesPerBlock(splitBlocks(tidy(text.trimEnd())), field);
    return { blocks: per.blocks, pageNum, cleanNote, baseSectionId: validCtx, pages: per.pages, clearManual };
  }
  return { blocks: [{ type: 'quote', text: clean }], pageNum, cleanNote, baseSectionId, clearManual };
}

export function insertSpokenText(value: string, at: number, spoken: string): { text: string; caret: number } {
  const before = value.slice(0, at);
  const gap = before && !/\s$/.test(before) ? ' ' : '';
  const text = before + gap + spoken + value.slice(at);
  return { text, caret: (before + gap + spoken).length };
}
