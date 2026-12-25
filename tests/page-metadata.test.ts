import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// Every page in the sitemap needs its own title (or a re-export of one) and a main-address tag,
// so Google doesn't treat pages as copies of the home page. The layout adds " · SIXXAB Money" to titles.
const src = fs.readFileSync(path.join(__dirname, '../src/app/sitemap.ts'), 'utf8');
const paths = [...src.matchAll(/\['(\/[^']*)'/g)].map((m) => m[1]);

describe('page metadata', () => {
  it('reads the sitemap', () => expect(paths.length).toBeGreaterThan(20));
  for (const p of paths) {
    it(`${p} has a canonical and its own title`, () => {
      let file = path.join(__dirname, '../src/app', p === '/' ? '' : p, 'page.tsx');
      let code = fs.readFileSync(file, 'utf8');
      const reexport = code.match(/export \{[^}]*metadata[^}]*\} from '([^']+)'/);
      if (reexport) code = fs.readFileSync(path.join(path.dirname(file), reexport[1] + '.tsx'), 'utf8');
      expect(code).toMatch(/canonical/);
      if (p !== '/') expect(code).toMatch(/title:/);
      expect(code).not.toMatch(/title: '[^']*· SIXXAB Money'/);
    });
  }
});
