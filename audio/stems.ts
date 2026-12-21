import manifest from "../piece/stems.manifest.json";
import type { TrackId } from "../piece/definition";

/** Written by scripts/upload-stems.mjs: track -> stem -> uploaded file. */
export type StemManifest = Record<string, Record<string, { url: string; bytes: number }>>;

const stems: StemManifest = manifest;

/** Every stem of a track, including stems no weather range selects. */
export function stemIdsOf(trackId: TrackId): string[] {
  return Object.keys(stems[trackId] ?? {});
}

export function stemUrl(trackId: TrackId, stemId: string): string {
  const entry = stems[trackId]?.[stemId];
  if (!entry) {
    throw new Error(`Stem "${stemId}" of ${trackId} is not in the manifest`);
  }
  return entry.url;
}

export function allStemUrls(): string[] {
  return Object.values(stems).flatMap((track) =>
    Object.values(track).map((s) => s.url)
  );
}
