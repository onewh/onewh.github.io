import SkillsPage from '@/components/portfolio/skills-page';
import { createPageMetadata } from '@/lib/seo';
export function generateStaticParams() {
  return [{ lang: 'en' }];
}
export const metadata = createPageMetadata({
  lang: 'en',
  page: 'skills',
  title: 'Skill atlas · Wang Hao',
  description:
    'Explore the links between semiconductor support, automotive electronics and software engineering in Wang Hao’s career.',
});
export default function Page() {
  return <SkillsPage initialLang="en" />;
}
