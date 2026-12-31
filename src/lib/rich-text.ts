// Turns the simple formatting agents write (**bold**, bullets, short headings) into blocks the page can draw.
// It returns plain data, never HTML, so an answer can't put markup on the page.
export interface Span { text: string; bold: boolean }
export interface TextBlock { kind: 'p' | 'h'; spans: Span[] }
export interface ListBlock { kind: 'ul' | 'ol'; items: Span[][] }
export type Block = TextBlock | ListBlock;

export function spans(line: string): Span[] {
  return line.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((t) => (/^\*\*[^*]+\*\*$/.test(t) ? { text: t.slice(2, -2), bold: true } : { text: t, bold: false }));
}

const BULLET = /^\s*[-*•]\s+/;
const NUMBER = /^\s*\d+[.)]\s+/;
const HEADING = /^#{1,4}\s+/;

export function blocks(text: string): Block[] {
  const out: Block[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) { out.push({ kind: 'p', spans: [] }); continue; } // a blank line ends a list
    const list = BULLET.test(line) ? 'ul' : NUMBER.test(line) ? 'ol' : null;
    const last = out.at(-1);
    if (list) {
      const item = spans(line.replace(list === 'ul' ? BULLET : NUMBER, ''));
      if (last && 'items' in last && last.kind === list) out[out.length - 1] = { kind: list, items: [...last.items, item] };
      else out.push({ kind: list, items: [item] });
    } else if (HEADING.test(line)) out.push({ kind: 'h', spans: spans(line.replace(HEADING, '')) });
    else if (/^\*\*[^*]+\*\*:?$/.test(line)) out.push({ kind: 'h', spans: [{ text: line.replace(/\*\*/g, '').replace(/:$/, ''), bold: true }] });
    else out.push({ kind: 'p', spans: spans(line) });
  }
  return out.filter((b) => !('spans' in b) || b.spans.length > 0);
}
