'use client';

import { useApp } from './providers';
import { cn } from '@/lib/utils';
import { Heart } from 'lucide-react';

export function Footer() {
  const { t, language } = useApp();

  return (
    <footer className="border-t border-border/40 bg-background/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-sm text-muted-foreground">
          <span className={cn(language === 'ar' && 'font-arabic')}>
            {t.footer.madeWith}
          </span>
          <Heart className="w-4 h-4 text-red-500 fill-red-500" />
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
