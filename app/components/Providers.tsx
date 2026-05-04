'use client';

import { ReactNode } from 'react';
import QueryProvider from '../lib/providers/QueryProvider';
import { LanguageProvider } from '../lib/LanguageContext';
import { ThemeProvider } from './ThemeProvider';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <LanguageProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          storageKey="ethereal-theme"
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </LanguageProvider>
    </QueryProvider>
  );
}
