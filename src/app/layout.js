import { VT323, Inter } from 'next/font/google';
import './globals.css';

const vt323 = VT323({
  subsets: ['latin', 'vietnamese'],
  weight: ['400'],
  display: 'swap',
  variable: '--font-pixel',
});

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  metadataBase: new URL('https://retro-studyspace.vercel.app'),
  title: 'Study Space — Không gian tập trung',
  description: 'Không gian học tập và làm việc cá nhân hóa phong cách retro pixel-art. Hỗ trợ Pomodoro, Lofi music và ghi chú.',
  icons: {
    icon: '/logo.jpg',
  },
  openGraph: {
    title: 'Study Space — Không gian tập trung',
    description: 'Không gian học tập và làm việc cá nhân hóa phong cách retro pixel-art',
    url: 'https://retro-studyspace.vercel.app',
    siteName: 'Study Space',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Study Space - Không gian học tập',
      },
    ],
    locale: 'vi_VN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Study Space — Không gian tập trung',
    description: 'Không gian học tập và làm việc cá nhân hóa phong cách retro pixel-art',
    images: ['/og-image.jpg'],
  },
};

import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={`${vt323.variable} ${inter.variable} font-pixel antialiased bg-charcoal text-white`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
