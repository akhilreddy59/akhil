import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Playfair_Display } from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Akhil Reddy — Selected Systems, Full-Stack & Applied AI',
  description:
    'Interactive 3D portfolio monograph by Pesaru Akhil Kumar Reddy featuring OurLetters, OurLinks, Enterprise RAG, and Multimodal AI systems.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[#EAE4D7] text-[#1E1C1A] font-sans antialiased selection:bg-[#9E2A2B]/20 selection:text-[#1E1C1A]">
        {children}
      </body>
    </html>
  );
}
