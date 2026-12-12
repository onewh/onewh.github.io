'use client';
import { LanguageProvider, type Lang } from '@/lib/i18n';
import SkillGraph from './skill-graph';
export default function SkillsPage({ initialLang }: { initialLang: Lang }) {
  return (
    <LanguageProvider
      initialLang={initialLang}
      altPath={initialLang === 'zh' ? '/en/skills' : '/skills'}
    >
      <SkillGraph />
    </LanguageProvider>
  );
}
