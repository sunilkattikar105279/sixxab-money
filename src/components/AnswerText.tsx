import { blocks, type Span } from '@/lib/rich-text';

const Line = ({ xs }: { xs: Span[] }) => <>{xs.map((s, i) => (s.bold ? <b key={i}>{s.text}</b> : s.text))}</>;

export function AnswerText({ text }: { text: string }) {
  return (
    <div className="answer">
      {blocks(text).map((b, i) => {
        if (b.kind === 'ul') return <ul key={i}>{b.items.map((x, j) => <li key={j}><Line xs={x} /></li>)}</ul>;
        if (b.kind === 'ol') return <ol key={i}>{b.items.map((x, j) => <li key={j}><Line xs={x} /></li>)}</ol>;
        return b.kind === 'h' ? <h3 key={i}><Line xs={b.spans} /></h3> : <p key={i}><Line xs={b.spans} /></p>;
      })}
    </div>
  );
}
