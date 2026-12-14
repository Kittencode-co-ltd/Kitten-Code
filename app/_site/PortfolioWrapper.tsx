'use client';
// Team profile slider: loads the photo list from assets/img/portfolio/<folder>/files.json and shows one
// slide per photo, then starts the Swiper slider around it.
import { useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { onLoad } from './dom';
import { swiper } from './vendor';

type Props = HTMLAttributes<HTMLDivElement> & { 'data-portfolio-folder'?: string };

export default function PortfolioWrapper({ children, ...props }: Props) {
  const folder = props['data-portfolio-folder'];
  const [files, setFiles] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const base = '/assets/img/portfolio/' + folder + '/';

  useEffect(() => {
    if (!folder) { setFailed(true); return; } // no photo folder: slide the page's own slides
    fetch(base + 'files.json')
      .then((res) => { if (!res.ok) throw new Error('Manifest not found: ' + base + 'files.json'); return res.json(); })
      .then(setFiles)
      .catch((err) => { console.warn('Portfolio loader error:', err.message); setFailed(true); });
  }, [folder, base]);

  // this slider is started here (SiteMotion leaves it alone): once the slides are in, or with the
  // page's own slides if the photo list can't be read
  useEffect(() => {
    if (!files && !failed) return;
    let alive = true;
    const off = onLoad(() => {
      const box = ref.current && ref.current.closest<HTMLElement>('.init-swiper');
      const configEl = box && box.querySelector('.swiper-config');
      if (!box || !configEl) return;
      try {
        const config = JSON.parse((configEl.textContent || '').trim());
        if (box.swiper) box.swiper.destroy(true, true);
        void swiper(box, config).then((sw) => { if (!alive) sw.destroy(true, true); });
      } catch (e) {
        console.warn('Portfolio loader: Could not init Swiper', e);
      }
    });
    return () => { alive = false; off(); };
  }, [files, failed]);

  return (
    <div {...props} ref={ref}>
      {files ? files.map((f) => (
        <div className="swiper-slide" key={f}>
          <img src={base + encodeURIComponent(f)} alt={f.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ')} loading="lazy" />
        </div>
      )) : children}
    </div>
  );
}
