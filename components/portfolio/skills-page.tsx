import { type Lang } from '@/lib/i18n';
import HomePage from './home-page';
export default function SkillsPage({ initialLang }: { initialLang: Lang }) {
  return <HomePage initialLang={initialLang} initialSection="skills" />;
}
