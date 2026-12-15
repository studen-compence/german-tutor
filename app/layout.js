import { Bricolage_Grotesque, Figtree } from 'next/font/google';
import './globals.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const body = Figtree({ subsets: ['latin'], variable: '--font-body', display: 'swap' });

export const metadata = {
  title: 'Gespräch – Learn German by talking',
  description: 'Practice German in spoken AI conversations with instant grammar feedback.',
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#F1F4F9' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
