import { describe, expect, it } from 'vitest';
import { blocks, spans } from '@/lib/rich-text';

describe('answer formatting', () => {
  it('reads headings, bullets, numbers and bold words', () => {
    const b = blocks('**Limits**\n- One a **day**\n- Two a week\n\n1. First\n2. Second\nDone.');
    expect(b.map((x) => x.kind)).toEqual(['h', 'ul', 'ol', 'p']);
    expect(b[1]).toEqual({ kind: 'ul', items: [[{ text: 'One a ', bold: false }, { text: 'day', bold: true }], [{ text: 'Two a week', bold: false }]] });
  });
  it('keeps markup and stray stars as plain text', () => {
    expect(spans('<b>x</b> 2*3')).toEqual([{ text: '<b>x</b> 2*3', bold: false }]);
    expect(blocks('')).toEqual([]);
  });
});
