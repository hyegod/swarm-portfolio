import { useEffect } from 'react';

interface RouteMeta {
  title: string;
  description: string;
}

const DEFAULT_META: RouteMeta = {
  title: 'Godlift Farrelio (GODDEV) — Civil Engineering × Software Development',
  description:
    'Godlift Farrelio (GODDEV) — Civil Engineering rigor meets Full-Stack software craft. Turning seismic load paths, BIM automation, and geospatial data into fast 60 FPS web, mobile, and 3D systems.',
};

const ROUTE_META: Record<string, RouteMeta> = {
  '/': DEFAULT_META,
  '/about': {
    title: 'About — Godlift Farrelio (GODDEV)',
    description:
      'Story, dual-track journey across Civil Engineering and Full-Stack Software, and 07 structural ground rules by Godlift Farrelio in Makassar.',
  },
  '/works': {
    title: 'Selected Works (04) — Godlift Farrelio (GODDEV)',
    description:
      'Case dossiers across seismic modeling, Revit/ETABS BIM automation, browser LiDAR terrain engines, and parametric structural systems.',
  },
  '/disciplines': {
    title: 'Disciplines & Capabilities — Godlift Farrelio (GODDEV)',
    description:
      'Five core engineering and software disciplines plus a 15-skill technical matrix spanning SNI 1726, Revit API, TypeScript, React, Python, and WebGL2.',
  },
  '/capabilities': {
    title: 'Disciplines & Capabilities — Godlift Farrelio (GODDEV)',
    description:
      'Five core engineering and software disciplines plus a 15-skill technical matrix spanning SNI 1726, Revit API, TypeScript, React, Python, and WebGL2.',
  },
  '/contact': {
    title: 'Contact — Godlift Farrelio (GODDEV)',
    description:
      'Start a project or role conversation with Godlift Farrelio (GODDEV) in Makassar (WITA / GMT+8).',
  },
};

function setMeta(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.setAttribute('content', content);
}

export function usePageMeta(pathname: string) {
  useEffect(() => {
    const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
    const meta = ROUTE_META[cleanPath] ?? DEFAULT_META;
    const fullUrl = `${window.location.origin}${cleanPath}`;

    document.title = meta.title;
    setMeta('meta[name="description"]', meta.description);
    setMeta('meta[property="og:title"]', meta.title);
    setMeta('meta[property="og:description"]', meta.description);
    setMeta('meta[property="og:url"]', fullUrl);
    setMeta('meta[name="twitter:title"]', meta.title);
    setMeta('meta[name="twitter:description"]', meta.description);
  }, [pathname]);
}
