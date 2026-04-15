'use client';

import { useApp } from '@/components/providers';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { QRGenerator } from '@/components/qr-generator';
import { cn } from '@/lib/utils';

export default function Home() {
  const { t, language } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
            <div className="absolute top-0 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
            <div className="absolute top-20 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          </div>

          <div className="container mx-auto px-4 py-12 sm:py-16">
            <div className="text-center mb-10 sm:mb-12">
              <h1 className={cn(
                'text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4',
                language === 'ar' && 'font-arabic leading-relaxed'
              )}>
                <span className="bg-gradient-to-r from-primary via-primary/80 to-primary bg-clip-text text-transparent">
                  {t.appName}
                </span>
              </h1>
              <p className={cn(
                'text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto',
                language === 'ar' && 'font-arabic leading-relaxed'
              )}>
                {t.tagline}
              </p>
            </div>

            {/* Features Pills */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-10 sm:mb-12">
              {[
                language === 'ar' ? 'روابط مواقع' : 'Website URLs',
                language === 'ar' ? 'شبكات واي فاي' : 'WiFi Networks',
                language === 'ar' ? 'بطاقات تعريف' : 'Contact Cards',
                language === 'ar' ? 'وسائل تواصل' : 'Social Media',
                language === 'ar' ? 'مدفوعات' : 'Payments',
              ].map((feature, idx) => (
                <span
                  key={idx}
                  className={cn(
                    'px-4 py-1.5 text-sm rounded-full bg-secondary text-secondary-foreground border border-border/50',
                    language === 'ar' && 'font-arabic'
                  )}
                >
                  {feature}
                </span>
              ))}
            </div>

            {/* QR Generator */}
            <QRGenerator />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
