'use client';

import { useState, useRef, useEffect } from 'react';
import QRCode from 'qrcode';
import { useApp } from './providers';
import { qrTypes, generateQRData, type QRCategory } from '@/lib/qr-types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Download, Settings2, QrCode, Check, Copy, Share2 } from 'lucide-react';

const categories: QRCategory[] = ['basic', 'contact', 'social', 'payment', 'apps'];

export function QRGenerator() {
  const { t, language, dir } = useApp();
  const [selectedType, setSelectedType] = useState('url');
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showSettings, setShowSettings] = useState(false);
  const [copied, setCopied] = useState(false);
  const [settings, setSettings] = useState({
    color: '#10b981',
    bgColor: '#ffffff',
    size: 256,
    errorCorrection: 'M' as 'L' | 'M' | 'Q' | 'H',
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const currentType = qrTypes.find((qt) => qt.id === selectedType)!;
  const filteredTypes = (category: QRCategory) => qrTypes.filter((qt) => qt.category === category);

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    const qrString = generateQRData(selectedType, formData);
    if (!qrString) {
      setQrDataUrl('');
      return;
    }

    QRCode.toDataURL(qrString, {
      width: settings.size,
      margin: 2,
      color: {
        dark: settings.color,
        light: settings.bgColor,
      },
      errorCorrectionLevel: settings.errorCorrection,
    }).then(setQrDataUrl).catch(console.error);
  }, [selectedType, formData, settings]);

  const downloadQR = async (format: 'png' | 'svg') => {
    const qrString = generateQRData(selectedType, formData);
    if (!qrString) return;

    if (format === 'svg') {
      const svg = await QRCode.toString(qrString, {
        type: 'svg',
        width: settings.size,
        margin: 2,
        color: {
          dark: settings.color,
          light: settings.bgColor,
        },
        errorCorrectionLevel: settings.errorCorrection,
      });
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qrcode-${selectedType}.svg`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const a = document.createElement('a');
      a.href = qrDataUrl;
      a.download = `qrcode-${selectedType}.png`;
      a.click();
    }
  };

  const copyToClipboard = async () => {
    if (!qrDataUrl) return;
    
    try {
      const response = await fetch(qrDataUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: copy the data URL
      await navigator.clipboard.writeText(qrDataUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareQR = async () => {
    if (!qrDataUrl) return;

    try {
      const response = await fetch(qrDataUrl);
      const blob = await response.blob();
      const file = new File([blob], `qrcode-${selectedType}.png`, { type: 'image/png' });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: t.qrTypes[selectedType as keyof typeof t.qrTypes],
          text: t.appName,
          files: [file],
        });
      } else if (navigator.share) {
        // Fallback for browsers that support share but not file sharing
        await navigator.share({
          title: t.qrTypes[selectedType as keyof typeof t.qrTypes],
          text: t.appName,
        });
      } else {
        // Fallback: copy to clipboard
        await copyToClipboard();
      }
    } catch (error) {
      // User cancelled or share failed - silently ignore
      if ((error as Error).name !== 'AbortError') {
        console.error('Share failed:', error);
      }
    }
  };

  const renderField = (field: string) => {
    const fieldLabel = t.fields[field as keyof typeof t.fields] || field;
    const placeholder = t.placeholders[field as keyof typeof t.placeholders] || '';

    if (field === 'encryption') {
      return (
        <div key={field} className="space-y-2">
          <Label className={cn(language === 'ar' && 'font-arabic')}>{fieldLabel}</Label>
          <Select value={formData[field] || 'WPA'} onValueChange={(v) => updateField(field, v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="WPA">WPA/WPA2</SelectItem>
              <SelectItem value="WEP">WEP</SelectItem>
              <SelectItem value="nopass">{language === 'ar' ? 'بدون كلمة مرور' : 'No Password'}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    }

    if (field === 'hidden') {
      return (
        <div key={field} className="flex items-center justify-between">
          <Label className={cn(language === 'ar' && 'font-arabic')}>{fieldLabel}</Label>
          <Switch
            checked={formData[field] === 'true'}
            onCheckedChange={(checked) => updateField(field, String(checked))}
          />
        </div>
      );
    }

    if (field === 'text' || field === 'body' || field === 'message' || field === 'description' || field === 'address') {
      return (
        <div key={field} className="space-y-2">
          <Label className={cn(language === 'ar' && 'font-arabic')}>{fieldLabel}</Label>
          <Textarea
            value={formData[field] || ''}
            onChange={(e) => updateField(field, e.target.value)}
            placeholder={placeholder}
            className={cn('min-h-[100px] resize-none', language === 'ar' && 'font-arabic text-right')}
            dir={dir}
          />
        </div>
      );
    }

    if (field === 'startDate' || field === 'endDate') {
      return (
        <div key={field} className="space-y-2">
          <Label className={cn(language === 'ar' && 'font-arabic')}>{fieldLabel}</Label>
          <Input
            type="datetime-local"
            value={formData[field] || ''}
            onChange={(e) => updateField(field, e.target.value)}
            className="[&::-webkit-calendar-picker-indicator]:invert-[0.5]"
          />
        </div>
      );
    }

    return (
      <div key={field} className="space-y-2">
        <Label className={cn(language === 'ar' && 'font-arabic')}>{fieldLabel}</Label>
        <Input
          type={field.includes('email') ? 'email' : field.includes('phone') || field.includes('mobile') ? 'tel' : 'text'}
          value={formData[field] || ''}
          onChange={(e) => updateField(field, e.target.value)}
          placeholder={placeholder}
          className={cn(language === 'ar' && 'font-arabic text-right')}
          dir={dir}
        />
      </div>
    );
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
      {/* Left Column - Form */}
      <div className="space-y-6">
        {/* Type Selection */}
        <Card className="border-border/50 bg-card">
          <CardContent className="p-4 sm:p-6">
            <h2 className={cn('text-lg font-semibold mb-4', language === 'ar' && 'font-arabic')}>
              {t.selectType}
            </h2>
            <Tabs defaultValue="basic" className="w-full relative z-0">
              <TabsList className="w-full flex-wrap h-auto gap-1 bg-muted/50 p-1">
                {categories.map((cat) => (
                  <TabsTrigger
                    key={cat}
                    value={cat}
                    className={cn(
                      'flex-1 min-w-[60px] text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground',
                      language === 'ar' && 'font-arabic'
                    )}
                  >
                    {t.categories[cat]}
                  </TabsTrigger>
                ))}
              </TabsList>
              {categories.map((cat) => (
                <TabsContent key={cat} value={cat} className="mt-4 relative">
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {filteredTypes(cat).map((qrType) => {
                      const Icon = qrType.icon;
                      return (
                        <button
                          type="button"
                          key={qrType.id}
                          onClick={() => {
                            setSelectedType(qrType.id);
                            setFormData({});
                          }}
                          className={cn(
                            'relative z-10 flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all cursor-pointer',
                            selectedType === qrType.id
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'border-border/50 hover:border-primary/50 hover:bg-muted/50'
                          )}
                        >
                          <Icon className="w-5 h-5" />
                          <span className={cn('text-xs text-center', language === 'ar' && 'font-arabic')}>
                            {t.qrTypes[qrType.id as keyof typeof t.qrTypes]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>

        {/* Form Fields */}
        <Card className="border-border/50 bg-card">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                {(() => {
                  const Icon = currentType.icon;
                  return <Icon className="w-5 h-5 text-primary" />;
                })()}
                <h2 className={cn('text-lg font-semibold', language === 'ar' && 'font-arabic')}>
                  {t.qrTypes[selectedType as keyof typeof t.qrTypes]}
                </h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSettings(!showSettings)}
                className={cn(showSettings && 'bg-muted')}
              >
                <Settings2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Settings Panel */}
            {showSettings && (
              <div className="mb-6 p-4 rounded-lg bg-muted/50 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className={cn(language === 'ar' && 'font-arabic')}>{t.settings.qrColor}</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={settings.color}
                        onChange={(e) => setSettings({ ...settings, color: e.target.value })}
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={settings.color}
                        onChange={(e) => setSettings({ ...settings, color: e.target.value })}
                        className="flex-1 font-mono text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className={cn(language === 'ar' && 'font-arabic')}>{t.settings.bgColor}</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={settings.bgColor}
                        onChange={(e) => setSettings({ ...settings, bgColor: e.target.value })}
                        className="w-12 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={settings.bgColor}
                        onChange={(e) => setSettings({ ...settings, bgColor: e.target.value })}
                        className="flex-1 font-mono text-sm"
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className={cn(language === 'ar' && 'font-arabic')}>
                    {t.settings.size}: {settings.size}px
                  </Label>
                  <Slider
                    value={[settings.size]}
                    onValueChange={([v]) => setSettings({ ...settings, size: v })}
                    min={128}
                    max={512}
                    step={32}
                  />
                </div>
                <div className="space-y-2">
                  <Label className={cn(language === 'ar' && 'font-arabic')}>{t.settings.errorCorrection}</Label>
                  <Select
                    value={settings.errorCorrection}
                    onValueChange={(v) => setSettings({ ...settings, errorCorrection: v as 'L' | 'M' | 'Q' | 'H' })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="L">{t.settings.low} (L - 7%)</SelectItem>
                      <SelectItem value="M">{t.settings.medium} (M - 15%)</SelectItem>
                      <SelectItem value="Q">{t.settings.quartile} (Q - 25%)</SelectItem>
                      <SelectItem value="H">{t.settings.high} (H - 30%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {currentType.fields.map(renderField)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Column - Preview */}
      <div className="lg:sticky lg:top-24 h-fit">
        <Card className="border-border/50 bg-card overflow-hidden">
          <CardContent className="p-4 sm:p-6">
            <h2 className={cn('text-lg font-semibold mb-4', language === 'ar' && 'font-arabic')}>
              {t.preview}
            </h2>
            <div className="flex flex-col items-center">
              <div
                className="relative w-full max-w-[300px] aspect-square rounded-xl overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: settings.bgColor }}
              >
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="QR Code" className="w-full h-full object-contain p-4" />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-muted-foreground p-8 text-center">
                    <QrCode className="w-16 h-16 opacity-30" />
                    <span className={cn('text-sm', language === 'ar' && 'font-arabic')}>
                      {t.noQRCode}
                    </span>
                  </div>
                )}
                <canvas ref={canvasRef} className="hidden" />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2 mt-6 w-full justify-center">
                <Button
                  onClick={() => downloadQR('png')}
                  disabled={!qrDataUrl}
                  className={cn('gap-2', language === 'ar' && 'font-arabic')}
                >
                  <Download className="w-4 h-4" />
                  {t.downloadPNG}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => downloadQR('svg')}
                  disabled={!qrDataUrl}
                  className={cn('gap-2', language === 'ar' && 'font-arabic')}
                >
                  <Download className="w-4 h-4" />
                  {t.downloadSVG}
                </Button>
                <Button
                  variant="outline"
                  onClick={copyToClipboard}
                  disabled={!qrDataUrl}
                  className={cn('gap-2', language === 'ar' && 'font-arabic')}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? t.copied : t.copy}
                </Button>
                <Button
                  variant="outline"
                  onClick={shareQR}
                  disabled={!qrDataUrl}
                  className={cn('gap-2', language === 'ar' && 'font-arabic')}
                >
                  <Share2 className="w-4 h-4" />
                  {t.share}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
