import { useEffect, useMemo, useRef, useState } from 'react';
import { uniquifySvgIds } from './uniquifySvgIds';

const prefMapLoaders = import.meta.glob('../minigames/maps/*.svg', { query: '?raw', import: 'default' });

export function PrefMapThumb({ slug }) {
  const hostRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(() => typeof IntersectionObserver === 'undefined');
  const [markup, setMarkup] = useState('');

  useEffect(() => {
    const host = hostRef.current;
    if (!host || shouldLoad) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px' },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, [shouldLoad]);

  useEffect(() => {
    if (!shouldLoad) return undefined;
    const loader = prefMapLoaders[`../minigames/maps/${slug}.svg`];
    if (!loader) return undefined;
    let cancelled = false;
    loader().then((mod) => {
      if (!cancelled) setMarkup(typeof mod === 'string' ? mod : mod.default);
    });
    return () => {
      cancelled = true;
    };
  }, [shouldLoad, slug]);

  const html = useMemo(
    () => (markup ? uniquifySvgIds(markup, `pref-${slug}`) : ''),
    [markup, slug],
  );

  return (
    <div
      ref={hostRef}
      className="pref-map-thumb h-full w-full"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
