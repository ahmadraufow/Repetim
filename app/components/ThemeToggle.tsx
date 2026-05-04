'use client';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-10 h-10" />;

  const isDark = resolvedTheme === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      className="p-2.5 rounded-2xl bg-surface border border-border text-muted hover:text-foreground hover:shadow-md transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary"
      aria-label={nextTheme === 'dark' ? 'Switch to dark mode' : 'Switch to light mode'}
      title={nextTheme === 'dark' ? 'Dark Mode' : 'Light Mode'}
    >
      {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
