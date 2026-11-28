'use client';

import { useEffect } from 'react';
import routes from '../content/legacy-routes.json';

const knownRoutes = new Set((routes as Array<{ route: string }>).map(({ route }) => route));

export default function NotFound() {
  useEffect(() => {
    const path = window.location.pathname;
    if (/\.html$/i.test(path)) {
      const clean = path.slice(0, -5).replace(/\/$/, '').replace(/\/index$/i, '') || '/';
      if (knownRoutes.has(clean)) window.location.replace(`${clean === '/' ? '/' : `${clean}/`}${window.location.search}${window.location.hash}`);
    } else if (knownRoutes.has(path.replace(/\/$/, '') || '/')) {
      const route = path.replace(/\/$/, '') || '/';
      if (route !== '/' && !path.endsWith('/')) {
        window.location.replace(`${route}/${window.location.search}${window.location.hash}`);
      }
    }
  }, []);
  return <main style={{ padding: '3rem', fontFamily: 'sans-serif' }}><h1>ไม่พบหน้านี้</h1><a href="/">กลับหน้าแรก</a></main>;
}
