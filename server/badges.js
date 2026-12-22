import { badgeSvg } from '../src/badge.js';
import { findEntry } from '../src/entries.js';
import { parseRepo } from '../src/repo.js';

/** Answers /badge/owner/repo.svg, and returns null for any other path. */
export function answerBadge(pathname, entries) {
  const repo = parseRepo(pathname.match(/^\/badge\/([^/]+\/[^/]+)\.svg$/)?.[1]);
  if (!repo) return null;
  return new Response(badgeSvg(findEntry(entries, repo)?.result?.verdict ?? 'pending'), {
    headers: { 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff' },
  });
}
