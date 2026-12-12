import { useEffect, useState, useRef } from 'react';
import { LanguageProvider, type Dict, type Lang } from '@/lib/i18n';
import HomeContent from '@/components/portfolio/home-content';
import ResumeContent from '@/components/portfolio/resume-content';
import SkillGraph from '@/components/portfolio/skill-graph';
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
  const [local, setLocal] = useState<{ page: Page; anchor: string }>();
  const page = local?.page ?? data?.page;
  const anchor = local?.anchor ?? data?.anchor;
  useEffect(() => {
    const receive = (e: MessageEvent<{ scene?: Scene }>) => {
      if (e.origin !== location.origin || e.source !== parent || !e.data?.scene)
        return;
      setData(e.data.scene);
      setLocal(undefined);
    };
    function click(e: MouseEvent) {
      const a = e.target instanceof Element ? e.target.closest('a') : null;
      if (!a) return;
      e.preventDefault();
      if (a.classList.contains('lang-toggle')) {
        parent.postMessage('language', location.origin);
        return;
      }
      const href = a.getAttribute('href') ?? '';
      if (!href.startsWith('/') && !href.startsWith('#')) return;
      const [pathname, id = ''] = href.split('#');
      setLocal({
        page: pathname.endsWith('/resume')
          ? 'resume'
          : pathname.endsWith('/skills')
            ? 'skills'
            : 'home',
        anchor: id,
      });
    }
    window.addEventListener('message', receive);
    document.addEventListener('click', click);
    parent.postMessage('ready', location.origin);
    return () => {
      window.removeEventListener('message', receive);
      document.removeEventListener('click', click);
    };
  }, []);
  useEffect(() => {
    if (!page) return;
    history.replaceState(null, '', anchor ? '#' + anchor : '/preview');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    const frame = requestAnimationFrame(() => {
      const target = anchor && document.getElementById(anchor);
      if (target) {
        const offset =
          (document.querySelector('.topbar')?.clientHeight ?? 0) + 14;
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - offset,
          behavior: 'instant',
        });
      } else window.scrollTo({ top: 0, behavior: 'instant' });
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
      {page === 'skills' ? (
        <SkillGraph />
      ) : page === 'resume' ? (
        <ResumeContent />
      ) : (
        <HomeContent />
      )}
    </LanguageProvider>
  );
}
