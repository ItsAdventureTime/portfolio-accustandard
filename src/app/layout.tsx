import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const archivo = localFont({
  src: './fonts/Archivo-Variable.woff2',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-archivo',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

export const metadata: Metadata = {
  // The title depends on the open screen, so `page.tsx` renders it.
  description:
    'Quotations, stock, purchasing, and payments for AccuStandard Medical and Diagnostic Supplies Corporation.',
  applicationName: 'AccuStandard ERP',
  // The X-Robots-Tag header says the same. Some crawlers read only the page.
  robots: { index: false, follow: false, noarchive: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${archivo.variable} h-full`}>
      <body className="min-h-full bg-ground font-sans text-ink antialiased">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
