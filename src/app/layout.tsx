import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const geist = localFont({
  src: './fonts/Geist-Variable.woff2',
  weight: '400 600',
  style: 'normal',
  display: 'swap',
  variable: '--font-geist',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});

const geistMono = localFont({
  src: './fonts/GeistMono-Variable.woff2',
  weight: '400 600',
  style: 'normal',
  display: 'swap',
  variable: '--font-geist-mono',
  fallback: ['SFMono-Regular', 'Consolas', 'monospace'],
});

export const metadata: Metadata = {
  title: {
    default: "AccuStandard ERP Dashboard",
    template: "%s | AccuStandard ERP",
  },
  description: "Control-first operations, inventory, purchasing, and finance workspace for AccuStandard Medical and Diagnostic Supplies Corporation.",
  applicationName: "AccuStandard ERP",
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#3f4b49',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} h-full`}>
      <body className="min-h-full bg-paper font-sans text-ink antialiased">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
