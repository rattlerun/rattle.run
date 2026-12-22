/** Reads an example's text into the blocks of its page. It uses a small part of Markdown, and `[example]` is where the code goes. */
export function readText(text) {
  return text.trim().split(/\n{2,}/).map((block) => {
    if (block === '[example]') return { type: 'example' };
    if (block.startsWith('## ')) return { type: 'heading', text: block.slice(3) };
    if (block.startsWith('```\n')) return { type: 'code', text: block.slice(4, -4) };
    if (block.startsWith('- `')) return { type: 'terms', items: block.split('\n').map((line) => /^- (`.+?`(?:, `[^`]+`)*): (.+)$/.exec(line).slice(1)) };
    return { type: 'paragraph', text: block };
  });
}

/** Splits a line into plain text, `code`, **names** and [links](/like-this). */
export function readLine(line) {
  return line.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).filter(Boolean).map((part) => {
    const link = /^\[(.+)\]\((.+)\)$/.exec(part);
    if (link) return { type: 'link', text: link[1], to: link[2] };
    if (/^`.+`$/.test(part)) return { type: 'code', text: part.slice(1, -1) };
    if (part.startsWith('**')) return { type: 'name', text: part.slice(2, -2) };
    return { type: 'plain', text: part };
  });
}
