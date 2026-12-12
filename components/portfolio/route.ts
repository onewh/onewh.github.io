import { useSyncExternalStore, type MouseEvent } from 'react';
import { useLang, type Lang } from '@/lib/i18n';

// Old bookmarks land in the same document as the rest of the portfolio.
export function resolveEntry() {
  const prefix = location.pathname.startsWith('/en') ? '/en' : '';
  const path = location.pathname.slice(prefix.length).replace(/\/$/, '');
  const route =
    path === '/skills'
      ? location.hash
        ? '#skill-' + location.hash.slice(1)
        : '#skills'
      : path === '/resume'
        ? '#resume'
        : '';
  if (route) {
    history.replaceState(null, '', (prefix || '/') + location.search + route);
    notify();
  }
}

const snapshot = () => location.hash.slice(1);
const language = (): Lang =>
  location.pathname.startsWith('/en') ? 'en' : 'zh';
const notify = () => window.dispatchEvent(new Event('portfolio:navigate'));
export function subscribe(change: () => void) {
  window.addEventListener('hashchange', change);
  window.addEventListener('popstate', change);
  window.addEventListener('portfolio:navigate', change);
  return () => {
    window.removeEventListener('hashchange', change);
    window.removeEventListener('popstate', change);
    window.removeEventListener('portfolio:navigate', change);
  };
}
export function usePageLanguage(initialLang: Lang) {
  return useSyncExternalStore(subscribe, language, () => initialLang);
}
export function useLocation(initialHash = '') {
  const { lang } = useLang();
  const hash = useSyncExternalStore(subscribe, snapshot, () => initialHash);
  return { en: lang === 'en', hash };
}
export function changeLanguage() {
  const next = location.pathname.startsWith('/en') ? '/' : '/en';
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>('main#main > section'),
  );
  const active = sections
    .filter((s) => s.getBoundingClientRect().top < innerHeight * 0.38)
    .pop();
  const top = active?.getBoundingClientRect().top ?? 0;
  history.replaceState(
    history.state,
    '',
    next + location.search + location.hash,
  );
  notify();
  if (active)
    requestAnimationFrame(() => {
      window.scrollBy({
        top: active.getBoundingClientRect().top - top,
        behavior: 'instant',
      });
    });
}
export function selectSkill(id: string) {
  history.replaceState(null, '', '#skill-' + id);
  notify();
}
export function goTo(url: string) {
  if (url === '#resume' || url.startsWith('#project-')) {
    history.pushState(
      { from: location.hash, path: location.pathname },
      '',
      url,
    );
    notify();
    return;
  }
  if (url.startsWith('#job-')) {
    const job = document.getElementById(url.slice(1));
    job?.setAttribute('open', '');
    if (location.hash.startsWith('#project-')) {
      history.replaceState(null, '', url);
      notify();
      requestAnimationFrame(() => {
        job?.querySelector('summary')?.focus({ preventScroll: true });
        job?.scrollIntoView();
      });
      return;
    }
  }
  location.hash = url;
}
export function closePanel() {
  if (history.state?.path === location.pathname) {
    history.back();
    return;
  }
  history.replaceState(
    null,
    '',
    location.pathname + location.search + (history.state?.from || ''),
  );
  notify();
}

export function openInline(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  event.preventDefault();
  goTo(event.currentTarget.hash);
}
