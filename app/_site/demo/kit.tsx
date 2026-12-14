// Small helpers the live demos share (was part of assets/js/demo/kit.js).
import { cloneElement, isValidElement, type ReactNode } from 'react';

// a list drawn from .map(): give each item its position as key. An empty list is null, so `list || fallback`
// still shows the fallback, as the empty string from .join('') did.
export function kids(list: ReactNode[]): ReactNode[] | null {
  if (!list.length) return null;
  return list.map((x, i) => (isValidElement(x) && x.key == null ? cloneElement(x, { key: i }) : x));
}

const ENT: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
// a lookup table of sample data that is read with keys from the page (data-v, saved state): any string key,
// each entry of the same shape
export function table<T>(o: Record<string, T>): Record<string, T> { return o; }

export function esc(s: unknown): string {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ENT[c]);
}
export function baht(n: number | string, dec?: number): string {
  return '฿' + Number(n).toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
}
export function num(n: number | string): string { return Number(n).toLocaleString('en-US'); }

// a QR-looking pattern for samples; random modules, not a scannable or payable code
export function FakeQR({ seed, label }: { seed: string | number; label?: string }) {
  const N = 29, c = 4;
  let h = 2166136261;
  const seedStr = String(seed);
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619) >>> 0;
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
  const finder = (x: number, y: number) => [
    <rect key={'a' + x + y} x={x * c} y={y * c} width={7 * c} height={7 * c} fill="#111" />,
    <rect key={'b' + x + y} x={(x + 1) * c} y={(y + 1) * c} width={5 * c} height={5 * c} fill="#fff" />,
    <rect key={'c' + x + y} x={(x + 2) * c} y={(y + 2) * c} width={3 * c} height={3 * c} fill="#111" />
  ];
  const out: ReactNode[] = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const inF = (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
    if (!inF && rnd() > 0.52) out.push(<rect key={x + '-' + y} x={x * c} y={y * c} width={c} height={c} fill="#111" />);
  }
  return (
    <svg viewBox={'0 0 ' + N * c + ' ' + N * c} className="qd-qr" role="img" aria-label={label || 'QR'}>
      <rect width="100%" height="100%" fill="#fff" />{out}{finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}
    </svg>
  );
}
