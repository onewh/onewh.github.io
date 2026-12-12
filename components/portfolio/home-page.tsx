'use client';
import { LanguageProvider, type Lang } from '@/lib/i18n';
import HomeContent from './home-content';
import { usePageLanguage } from './route';

export default function HomePage({
  initialLang,
  initialSection,
}: {
  initialLang: Lang;
  initialSection?: 'resume' | 'skills';
}) {
  const lang = usePageLanguage(initialLang);
  return (
    <LanguageProvider initialLang={lang} altPath={lang === 'zh' ? '/en' : '/'}>
      <HomeContent initialSection={initialSection} />
    </LanguageProvider>
  );
}
