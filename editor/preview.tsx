import { useEffect, useState, useRef } from 'react';
import { LanguageProvider, type Dict, type Lang } from '@/lib/i18n';
import HomeContent from '@/components/portfolio/home-content';
import ResumeContent from '@/components/portfolio/resume-content';
import type { Page } from './model';

type Scene = { page: Page; lang: Lang; content: Dict; anchor: string };
export function Preview({
  scene,
  mobile,
  toggleLang,
}: {
  scene: Scene;
  mobile: boolean;
  toggleLang: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const receive = (e: MessageEvent) => {
      if (
        e.origin !== location.origin ||
        e.source !== frame.current?.contentWindow
      )
        return;
      if (e.data === 'language') toggleLang();
      if (e.data === 'ready') setReady(true);
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [toggleLang]);
  useEffect(() => {
    if (ready)
      frame.current?.contentWindow?.postMessage({ scene }, location.origin);
  }, [ready, scene]);
  return (
    <div className={mobile ? 'preview-frame phone' : 'preview-frame'}>
      <iframe
        ref={frame}
        title="网站实时预览"
        src="/preview"
        onLoad={() => setReady(true)}
      />
    </div>
  );
}

export function PreviewApp() {
  const [data, setData] = useState<Scene>();
  const page = data?.page;
  const anchor =
    page === 'skills' ? 'skill-' + (data?.anchor || 'fae') : data?.anchor;
  useEffect(() => {
    const receive = (e: MessageEvent<{ scene?: Scene }>) => {
      if (e.origin !== location.origin || e.source !== parent || !e.data?.scene)
        return;
      setData(e.data.scene);
    };
    function click(e: MouseEvent) {
      if (!(e.target instanceof Element)) return;
      const toggle = e.target.closest('.lang,.lang-toggle,footer button');
      if (toggle) {
        e.preventDefault();
        e.stopPropagation();
        parent.postMessage('language', location.origin);
      } else if (
        e.target.closest('a[href^="mailto:"],.resume-tools > a:first-child')
      ) {
        e.preventDefault();
      }
    }
    window.addEventListener('message', receive);
    document.addEventListener('click', click, true);
    parent.postMessage('ready', location.origin);
    return () => {
      window.removeEventListener('message', receive);
      document.removeEventListener('click', click, true);
    };
  }, []);
  useEffect(() => {
    if (!page) return;
    history.replaceState(null, '', anchor ? '#' + anchor : '/preview');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    const frame = requestAnimationFrame(() => {
      const target = anchor && document.getElementById(anchor);
      const offset = (document.querySelector('.mast')?.clientHeight ?? 0) + 16;
      window.scrollTo({
        top: target
          ? target.getBoundingClientRect().top + window.scrollY - offset
          : 0,
        behavior: 'instant',
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [page, anchor]);
  if (!data) return null;
  return (
    <LanguageProvider
      initialLang={data.lang}
      altPath="#"
      content={data.content}
    >
      {page === 'resume' ? <ResumeContent /> : <HomeContent />}
    </LanguageProvider>
  );
}
