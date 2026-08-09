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
  title: 'Study Space — Không gian tập trung',
  description: 'Không gian học tập và làm việc cá nhân hóa phong cách retro pixel-art',
  icons: {
    icon: '/logo.jpg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body className={`${vt323.variable} ${inter.variable} font-pixel antialiased bg-charcoal text-white`}>
        {children}
      </body>
    </html>
  );
}
