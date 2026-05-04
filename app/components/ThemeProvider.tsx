'use client';

import { CssBaseline } from '@mui/material';
import { ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material/styles';
import {
  ThemeProvider as NextThemesProvider,
  useTheme as useNextThemes,
  type ThemeProviderProps,
} from 'next-themes';
import type { ReactNode } from 'react';
import { useMemo } from 'react';

function EtherealMuiThemeProvider({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useNextThemes();
  const mode = resolvedTheme === 'dark' ? 'dark' : 'light';

  const muiTheme = useMemo(() => {
    const isDark = mode === 'dark';

    return createTheme({
      palette: {
        mode,
        primary: {
          main: isDark ? '#7C3AED' : '#4F46E5',
        },
        secondary: {
          main: isDark ? '#2DD4BF' : '#14B8A6',
        },
        background: {
          default: isDark ? '#020617' : '#F7F7FF',
          paper: isDark ? '#0B1220' : '#FFFFFF',
        },
        text: {
          primary: isDark ? '#F8FAFC' : '#0F172A',
          secondary: isDark ? '#94A3B8' : '#475569',
        },
      },
      typography: {
        fontFamily:
          'var(--font-geist-sans), Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif',
        fontWeightRegular: 500,
        button: {
          textTransform: 'none',
          fontWeight: 800,
        },
      },
      shape: {
        borderRadius: 18,
      },
      components: {
        MuiButton: {
          styleOverrides: {
            root: {
              borderRadius: 14,
              textTransform: 'none',
              fontWeight: 800,
              transition: 'background-color 200ms ease, color 200ms ease, border-color 200ms ease',
            },
          },
        },
        MuiPaper: {
          styleOverrides: {
            root: {
              backgroundImage: 'none',
            },
          },
        },
      },
    });
  }, [mode]);

  return (
    <MuiThemeProvider theme={muiTheme}>
      {/* Helps MUI components pick up correct color-scheme without fighting Tailwind. */}
      <CssBaseline enableColorScheme />
      {children}
    </MuiThemeProvider>
  );
}

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider {...props}>
      <EtherealMuiThemeProvider>{children}</EtherealMuiThemeProvider>
    </NextThemesProvider>
  );
}
