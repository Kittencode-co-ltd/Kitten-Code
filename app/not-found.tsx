// Shown for addresses that match no page or file.
export const metadata = {
  title: 'ไม่พบหน้านี้ — KITTEN CODE', robots: { index: false },
  icons: { icon: [{ url: '/assets/img/favicon-32.png', sizes: '32x32' }, { url: '/assets/img/favicon-192.png', sizes: '192x192' }] }
};

export default function NotFound() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', margin: 0, background: '#15222b', color: '#e5eaee', fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: '1.5rem' }}>
      <div>
        <p style={{ fontSize: '3rem', fontWeight: 700, margin: 0, color: '#ff4a17' }}>404</p>
        <p style={{ margin: '0.5rem 0 1.5rem' }}>ไม่พบหน้านี้ · Page not found</p>
        <a href="/" style={{ color: '#fff' }}>กลับหน้าแรก · Home</a>
      </div>
    </main>
  );
}
