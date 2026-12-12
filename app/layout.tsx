import type { Metadata, Viewport } from 'next';
import { SITE_NAME, SITE_URL } from '@/lib/seo';
import zh from '@/data/zh.json';
import en from '@/data/en.json';
import './globals.css';

const description =
  '王浩的个人网站。现任株洲宏达 FAE，负责分立器件与集成电路产品技术支持，拥有电子科学与技术专业背景及移动端软件开发经验。';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: '王浩 · FAE / 半导体技术支持',
  description,
  applicationName: SITE_NAME,
  authors: [{ name: '王浩', url: SITE_URL }],
  creator: '王浩',
  category: 'technology',
  keywords: [
    '王浩',
    'FAE',
    '现场应用工程师',
    '半导体技术支持',
    '分立器件',
    '集成电路',
    '汽车电子',
    'iOS 开发',
    'Flutter',
    'Wang Hao',
  ],
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
    shortcut: '/favicon.svg',
  },
  manifest: '/manifest.webmanifest',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
};

export const viewport: Viewport = {
  themeColor: '#0b0a10',
  colorScheme: 'dark',
};

// Install before the framework router. Both languages and legacy entry points
// share a document, even when the visible pathname changes. On static hosting
// only the portfolio should handle those in-document history traversals.
const portfolioHistory = `(() => {
  const entry = location.pathname;
  window.addEventListener('popstate', (event) => {
    const path = location.pathname;
    if (path === entry || (path !== '/' && path !== '/en')) return;
    event.stopImmediatePropagation();
    window.dispatchEvent(new Event('portfolio:navigate'));
  }, true);
})();`;

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: zh.home.name,
  alternateName: en.home.name,
  url: SITE_URL,
  email: `mailto:${zh.home.email}`,
  jobTitle: 'Field Application Engineer',
  worksFor: {
    '@type': 'Organization',
    name: zh.home.experience.jobs[0].company,
  },
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: zh.home.about.school,
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: '昆明',
    addressCountry: 'CN',
  },
  knowsAbout: [
    '半导体分立器件',
    '集成电路',
    'FAE 技术支持',
    '汽车电子',
    'iOS 开发',
    'Flutter',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body>
        <script dangerouslySetInnerHTML={{ __html: portfolioHistory }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replaceAll('<', '\\u003c'),
          }}
        />
        {children}
      </body>
    </html>
  );
}
