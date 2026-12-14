// Digital business card: /card?u=<slug>. Staff make and publish it in the back office (Name card).
import CardApp from './CardApp';

const GLYPHS = [
  ['7%', '0s', '1', '</>'], ['15%', '-5s', '0.75', '{ }'], ['24%', '-9s', '0.9', '01'], ['33%', '-3s', '0.7', 'AI'],
  ['43%', '-12s', '0.8', '=>'], ['52%', '-7s', '1', '</>'], ['61%', '-1s', '0.75', '( )'], ['70%', '-10s', '0.85', '#'],
  ['79%', '-4s', '0.7', '0x'], ['88%', '-8s', '0.9', '{ }'], ['95%', '-13s', '0.75', '01'], ['3%', '-6s', '0.7', '&&']
];

export default function Page() {
  return (
    <>
      <div className="kc-glyphs" aria-hidden="true">
        {GLYPHS.map(([x, d, s, g], i) => <span key={i} style={{ '--x': x, '--d': d, '--s': s }}>{g}</span>)}
      </div>
      <CardApp />
    </>
  );
}
