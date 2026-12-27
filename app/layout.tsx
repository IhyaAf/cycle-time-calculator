import type { Metadata, Viewport } from 'next';
import { Manrope } from 'next/font/google';
import './globals.css';

const font = Manrope({ subsets: ['latin'], variable: '--font' });

export const metadata: Metadata = {
  title: 'Cycle Time Calculator',
  description: 'Estimasi waktu charging, tie-up, dan final check',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
