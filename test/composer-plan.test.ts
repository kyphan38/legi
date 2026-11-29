import assert from 'node:assert/strict';
import { test } from 'node:test';

import { insertSpokenText, planComposerWrite, resolveComposerCommit } from '@/lib/composer-plan';
import type { BookRow, QuoteRow } from '@/types/legi';

const sampleBook: BookRow = {
  id: 'b1',
  title: 'Designing Data-Intensive Applications',
  author: 'Martin Kleppmann',
  status: 'reading',
  format: 'paper',
  totalPages: 600,
  currentPage: 40,
  pdfUrl: null,
  takeaway: null,
  sections: [],
  startedAt: 1,
  finishedAt: null,
  lastOpenedAt: 1,
  deletedAt: null,
  createdAt: 1,
  updatedAt: 1,
};

const existingQuote: QuoteRow = {
  id: 'q-old',
  bookId: 'b1',
  sectionId: null,
  kind: 'quote',
  text: 'Reliability means continuing to work correctly.',
  note: 'starred',
  page: 6,
  favorite: true,
  source: 'typed',
  answeredBy: null,
  shownCount: 0,
  lastShownAt: null,
  trashedWithBook: false,
  deletedAt: null,
  createdAt: 1,
  updatedAt: 1,
};

test('planComposerWrite creates heading sections, sets startPage, and moves existing quotes instead of duplicating', () => {
  const plan = planComposerWrite({
    book: sampleBook,
    sections: [],
    liveQuotes: [existingQuote],
    blocks: [
      { type: 'heading', depth: 2, title: 'Chapter 1' },
      { type: 'quote', text: 'Reliability means continuing to work correctly.' },
      { type: 'quote', text: 'Scalability describes ability to cope with load.' },
    ],
    pageNum: 45,
    cleanNote: 'final note',
    baseSectionId: null,
    kind: 'quote',
    pasted: true,
    pages: [null, 42, 48],
  });

  assert.equal(plan.addedSectionIds.length, 1);
  const newSecId = plan.addedSectionIds[0];
  assert.equal(plan.sections[0].startPage, 42);
  assert.equal(plan.moves.length, 1);
  assert.equal(plan.moves[0].quote.id, 'q-old');
  assert.equal(plan.moves[0].sectionId, newSecId);
  assert.equal(plan.inputs.length, 1);
  assert.equal(plan.inputs[0].page, 48);
  assert.equal(plan.inputs[0].note, 'final note');
  assert.equal(plan.bookPatch.currentPage, 48);
});

test('resolveComposerCommit parses trailing page token and insertSpokenText adds space when needed', () => {
  const res = resolveComposerCommit({
    text: 'Simplicity is prerequisite for reliability. p.52',
    note: '',
    page: '10',
    marked: false,
    splitOn: false,
    sections: [],
    validCtx: null,
    storedCtx: null,
  });
  assert.ok(res);
  assert.equal(res.pageNum, 52);
  assert.equal(res.clearManual, true);

  assert.deepEqual(insertSpokenText('Hello', 5, 'world'), { text: 'Hello world', caret: 11 });
  assert.deepEqual(insertSpokenText('Hello ', 6, 'world'), { text: 'Hello world', caret: 11 });
});
