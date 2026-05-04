'use client';
import { useState } from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage, Language } from '../lib/LanguageContext';

const languages: { code: Language; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
  { code: 'tj', label: 'Тоҷикӣ', flag: '🇹🇯' },
];

export function LanguageSelector({ variant = 'default' }: { variant?: 'default' | 'minimal' }) {
  const [isOpen, setIsOpen] = useState(false);
  const { lang: currentLang, setLang } = useLanguage();

  const selectLanguage = (code: Language) => {
    setLang(code);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 transition-all ${
          variant === 'minimal' 
          ? 'text-xs font-bold text-muted hover:text-primary' 
          : 'bg-surface/50 border border-border px-3 py-2 rounded-xl text-xs font-bold'
        }`}
      >
        <Globe className="w-4 h-4" />
        <span className="uppercase">{currentLang}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute right-0 mt-2 w-40 bg-card border border-border rounded-2xl shadow-xl z-50 overflow-hidden"
            >
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => selectLanguage(lang.code)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-xs font-bold hover:bg-surface transition-colors ${
                    currentLang === lang.code ? 'text-primary' : 'text-foreground'
                  }`}
                >
                  <span className="text-lg">{lang.flag}</span>
                  {lang.label}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
