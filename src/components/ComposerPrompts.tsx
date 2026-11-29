'use client';

import Link from 'next/link';

import type { BookRow, QuoteKind, QuoteRow } from '@/types/legi';

interface Props {
  canSplit: boolean;
  splitOn: boolean;
  onToggleSplit: () => void;
  counts: { quotes: number; headings: number };
  broken: boolean;
  similarQuote: QuoteRow | null | undefined;
  similarBook: BookRow | null | undefined;
  onSaveAnyway: () => void;
  kindMenu: boolean;
  kinds: QuoteKind[];
  kind: QuoteKind;
  onSelectKind: (k: QuoteKind) => void;
  showNote: boolean;
  onToggleNote: () => void;
}

export default function ComposerPrompts({
  canSplit,
  splitOn,
  onToggleSplit,
  counts,
  broken,
  similarQuote,
  similarBook,
  onSaveAnyway,
  kindMenu,
  kinds,
  kind,
  onSelectKind,
  showNote,
  onToggleNote,
}: Props) {
  return (
    <>
      {canSplit && (
        <p className="fade-in py-1 text-[13px]">
          <button
            type="button"
            onPointerDown={(e) => e.preventDefault()}
            onClick={onToggleSplit}
            aria-pressed={splitOn}
            className={splitOn ? 'text-ink' : 'text-faint hover:text-muted'}
          >
            {splitOn ? '✓ ' : ''}split into {counts.quotes} {counts.quotes === 1 ? 'quote' : 'quotes'}
            {counts.headings > 0 && ` and ${counts.headings} ${counts.headings === 1 ? 'section' : 'sections'}`}
          </button>
        </p>
      )}
      {broken && <p className="py-1 text-[13px] text-muted">Text looks broken. Try a photo.</p>}
      {similarQuote && (
        <p className="fade-in flex flex-wrap items-baseline gap-x-3 py-1 text-[13px] text-muted">
          <span className="min-w-0 truncate">
            Similar in {similarBook?.title ?? 'Inbox'}
            {similarQuote.page ? `, p. ${similarQuote.page}` : ''}
          </span>
          <Link
            href={similarQuote.bookId ? `/book/?id=${similarQuote.bookId}&q=${similarQuote.id}` : `/inbox/?q=${similarQuote.id}`}
            className="text-ink"
          >
            open
          </Link>
          <button type="button" onClick={onSaveAnyway} className="text-faint hover:text-ink">
            save anyway
          </button>
        </p>
      )}

      {kindMenu && (
        <div className="fade-in flex items-center gap-4 py-1 text-[13px]">
          {kinds.map((k) => (
            <button
              key={k}
              type="button"
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => onSelectKind(k)}
              aria-pressed={k === kind}
              className={k === kind ? 'text-ink' : 'text-faint hover:text-muted'}
            >
              {k}
            </button>
          ))}
          <span className="text-line" aria-hidden>
            |
          </span>
          <button
            type="button"
            onClick={onToggleNote}
            aria-pressed={showNote}
            className={showNote ? 'text-ink' : 'text-faint hover:text-muted'}
          >
            {showNote ? '✓ note' : '+ note'}
          </button>
        </div>
      )}
    </>
  );
}
