'use client';

// This app's setting for the shared recorder (src/shared/voice, from _shared).
import { useRecorder as useSharedRecorder } from '@/shared/voice/useRecorder';

export type { Recording, RecorderState } from '@/shared/voice/useRecorder';

/** Auto-stops after 2 minutes: a long quote read aloud. The take is kept for stop(). */
const MAX_MS = 120_000;

export function useRecorder() {
  return useSharedRecorder({ maxMs: MAX_MS });
}
