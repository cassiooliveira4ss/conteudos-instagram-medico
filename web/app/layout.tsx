import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/layout/Navbar';

import MedExcelLogo from '@/components/ui/MedExcelLogo';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  weight: ['400', '500', '600', '700', '800', '900'],
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: 'MEDEXCEL • Automação de Conteúdo Médico Humanizado (4:5)',
  description: 'Arquitetura clínica de conteúdo, roteiros e copywriting humanizado para Instagram médico.',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${dmSans.variable}`}>
      <body className="bg-[#F6F5F2] text-[#141413] antialiased flex flex-col min-h-screen selection:bg-[#141413] selection:text-[#F6F5F2] font-sans">
        <div className="grain pointer-events-none" />
        <Navbar />
        <main className="flex-1 w-full">
          {children}
        </main>
        <footer className="border-t border-[#E5E3DC] bg-[#ECEAE3] py-8 text-xs text-[#706E66]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <MedExcelLogo size={20} className="w-5 h-5" />
              <span className="font-bold tracking-wider text-[#141413]">MEDEXCEL</span>
              <span>• Clinical Content Architecture</span>
            </div>
            <p>Conformidade Integral com a Resolução CFM 2.336/2023 • Formato 4:5 Instagram Feed</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
