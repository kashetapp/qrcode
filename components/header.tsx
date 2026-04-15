'use client';

import { useApp } from './providers';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Moon, Sun, Languages, QrCode, ChevronDown } from 'lucide-react';

export function Header() {
  const { theme, setTheme, language, setLanguage, t } = useApp();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg shadow-primary/25">
              <QrCode className="w-5 h-5 text-primary-foreground" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className={cn(
              'text-lg font-bold tracking-tight',
              language === 'ar' && 'font-arabic'
            )}>
              {t.appName}
            </span>
            <span className="text-xs text-muted-foreground hidden sm:block">
              {language === 'ar' ? 'أنشئ • حمّل • شارك' : 'Create • Download • Share'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-9 h-9"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </Button>

          {/* Language Selector */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5 h-9 px-3">
                <Languages className="w-4 h-4" />
                <span className={cn('hidden sm:inline', language === 'ar' && 'font-arabic')}>
                  {language === 'ar' ? 'العربية' : 'English'}
                </span>
                <ChevronDown className="w-3 h-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                onClick={() => setLanguage('ar')}
                className={cn(language === 'ar' && 'bg-accent')}
              >
                <span className="font-arabic">العربية</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => setLanguage('en')}
                className={cn(language === 'en' && 'bg-accent')}
              >
                English
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
