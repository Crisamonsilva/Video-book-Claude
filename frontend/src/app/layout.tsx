import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { NotificationCenter } from '@/components/ui/NotificationCenter';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Book2Video - AI-Powered Book to Video Conversion',
  description: 'Transform your books into professional videos with AI. Upload any book and get a narrated video with images, powered by OpenAI GPT-4 and ElevenLabs.',
  keywords: ['book to video', 'AI video generation', 'book conversion', 'automated video creation', 'OpenAI', 'educational videos'],
  authors: [{ name: 'Book2Video Team' }],
  openGraph: {
    title: 'Book2Video - AI-Powered Book to Video Conversion',
    description: 'Transform your books into professional videos with AI',
    type: 'website',
    url: 'https://book2video.com',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Book2Video - AI-Powered Book to Video Conversion',
    description: 'Transform your books into professional videos with AI',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full antialiased`}>
        <ErrorBoundary>
          <LanguageProvider>
            {children}
            <NotificationCenter />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#1f2937',
                  color: '#f3f4f6',
                  border: '1px solid #374151',
                  borderRadius: '12px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.1)',
                },
                success: {
                  style: {
                    border: '1px solid #10b981',
                  },
                },
                error: {
                  style: {
                    border: '1px solid #ef4444',
                  },
                },
              }}
            />
          </LanguageProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}