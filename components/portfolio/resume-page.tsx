import { type Lang } from '@/lib/i18n';
import HomePage from './home-page';
export default function ResumePage({ initialLang }: { initialLang: Lang }) {
  return <HomePage initialLang={initialLang} initialSection="resume" />;
}
