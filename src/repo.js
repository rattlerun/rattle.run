const OWNER = /^[a-z0-9](?:[a-z0-9-]{0,38})$/i;
const NAME = /^(?!\.{1,2}$)[a-z0-9._-]{1,100}$/i;

/** Reads `owner/repo` or a GitHub link, and returns null for anything else. */
export function parseRepo(input) {
  const path = String(input ?? '').trim().replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, '');
  const [owner, rawName] = path.split(/[/?#]/);
  const name = rawName?.replace(/\.git$/i, '');
  return OWNER.test(owner ?? '') && NAME.test(name ?? '') ? `${owner}/${name}` : null;
}
