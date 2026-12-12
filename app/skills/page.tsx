import SkillsPage from '@/components/portfolio/skills-page';
import { createPageMetadata } from '@/lib/seo';
export const metadata = createPageMetadata({
  lang: 'zh',
  page: 'skills',
  title: '技能星图 · 王浩',
  description:
    '从半导体技术支持、汽车电子和软件工程三个方向，探索王浩的技能和工作经历。',
});
export default function Page() {
  return <SkillsPage initialLang="zh" />;
}
