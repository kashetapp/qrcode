import {
  Globe,
  Type,
  Mail,
  Phone,
  MessageSquare,
  Wifi,
  User,
  MapPin,
  Calendar,
  Twitter,
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  CreditCard,
  Bitcoin,
  Apple,
  Play,
  Send,
  Camera,
  Image,
  type LucideIcon,
} from 'lucide-react';

export type QRCategory = 'basic' | 'contact' | 'social' | 'payment' | 'apps';

export interface QRType {
  id: string;
  icon: LucideIcon;
  category: QRCategory;
  fields: string[];
}

export const qrTypes: QRType[] = [
  // Basic
  { id: 'url', icon: Globe, category: 'basic', fields: ['url'] },
  { id: 'text', icon: Type, category: 'basic', fields: ['text'] },
  { id: 'image', icon: Image, category: 'basic', fields: ['imageUrl'] },
  
  // Contact
  { id: 'email', icon: Mail, category: 'contact', fields: ['email', 'subject', 'body'] },
  { id: 'phone', icon: Phone, category: 'contact', fields: ['phone'] },
  { id: 'sms', icon: MessageSquare, category: 'contact', fields: ['phone', 'message'] },
  { id: 'wifi', icon: Wifi, category: 'contact', fields: ['networkName', 'password', 'encryption', 'hidden'] },
  { id: 'vcard', icon: User, category: 'contact', fields: ['firstName', 'lastName', 'organization', 'title', 'email', 'mobile', 'work', 'website', 'address'] },
  { id: 'location', icon: MapPin, category: 'contact', fields: ['latitude', 'longitude'] },
  { id: 'event', icon: Calendar, category: 'contact', fields: ['eventTitle', 'description', 'location', 'startDate', 'endDate'] },
  
  // Social
  { id: 'whatsapp', icon: MessageSquare, category: 'social', fields: ['phone', 'message'] },
  { id: 'twitter', icon: Twitter, category: 'social', fields: ['username'] },
  { id: 'instagram', icon: Instagram, category: 'social', fields: ['username'] },
  { id: 'facebook', icon: Facebook, category: 'social', fields: ['username'] },
  { id: 'linkedin', icon: Linkedin, category: 'social', fields: ['username'] },
  { id: 'youtube', icon: Youtube, category: 'social', fields: ['channelId'] },
  { id: 'tiktok', icon: Play, category: 'social', fields: ['username'] },
  { id: 'snapchat', icon: Camera, category: 'social', fields: ['username'] },
  { id: 'telegram', icon: Send, category: 'social', fields: ['username'] },
  
  // Payment
  { id: 'paypal', icon: CreditCard, category: 'payment', fields: ['email', 'amount'] },
  { id: 'bitcoin', icon: Bitcoin, category: 'payment', fields: ['walletAddress', 'amount'] },
  { id: 'ethereum', icon: Bitcoin, category: 'payment', fields: ['walletAddress', 'amount'] },
  
  // Apps
  { id: 'appstore', icon: Apple, category: 'apps', fields: ['appId'] },
  { id: 'playstore', icon: Play, category: 'apps', fields: ['appId'] },
];

export function generateQRData(type: string, data: Record<string, string>): string {
  switch (type) {
    case 'url':
      return data.url || '';
    
    case 'text':
      return data.text || '';
    
    case 'image':
      return data.imageUrl || '';
    
    case 'email':
      const emailParams = new URLSearchParams();
      if (data.subject) emailParams.set('subject', data.subject);
      if (data.body) emailParams.set('body', data.body);
      const emailQuery = emailParams.toString();
      return `mailto:${data.email || ''}${emailQuery ? '?' + emailQuery : ''}`;
    
    case 'phone':
      return `tel:${data.phone || ''}`;
    
    case 'sms':
      return `sms:${data.phone || ''}${data.message ? '?body=' + encodeURIComponent(data.message) : ''}`;
    
    case 'wifi':
      const hidden = data.hidden === 'true' ? 'H:true;' : '';
      return `WIFI:T:${data.encryption || 'WPA'};S:${data.networkName || ''};P:${data.password || ''};${hidden};`;
    
    case 'vcard':
      return `BEGIN:VCARD
VERSION:3.0
N:${data.lastName || ''};${data.firstName || ''}
FN:${data.firstName || ''} ${data.lastName || ''}
ORG:${data.organization || ''}
TITLE:${data.title || ''}
TEL;TYPE=CELL:${data.mobile || ''}
TEL;TYPE=WORK:${data.work || ''}
EMAIL:${data.email || ''}
URL:${data.website || ''}
ADR:;;${data.address || ''}
END:VCARD`;
    
    case 'location':
      return `geo:${data.latitude || '0'},${data.longitude || '0'}`;
    
    case 'event':
      const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      };
      return `BEGIN:VEVENT
SUMMARY:${data.eventTitle || ''}
DESCRIPTION:${data.description || ''}
LOCATION:${data.location || ''}
DTSTART:${formatDate(data.startDate)}
DTEND:${formatDate(data.endDate)}
END:VEVENT`;
    
    case 'whatsapp':
      return `https://wa.me/${(data.phone || '').replace(/[^0-9]/g, '')}${data.message ? '?text=' + encodeURIComponent(data.message) : ''}`;
    
    case 'twitter':
      return `https://twitter.com/${(data.username || '').replace('@', '')}`;
    
    case 'instagram':
      return `https://instagram.com/${(data.username || '').replace('@', '')}`;
    
    case 'facebook':
      return `https://facebook.com/${data.username || ''}`;
    
    case 'linkedin':
      return `https://linkedin.com/in/${data.username || ''}`;
    
    case 'youtube':
      return `https://youtube.com/channel/${data.channelId || ''}`;
    
    case 'tiktok':
      return `https://tiktok.com/@${(data.username || '').replace('@', '')}`;
    
    case 'snapchat':
      return `https://snapchat.com/add/${data.username || ''}`;
    
    case 'telegram':
      return `https://t.me/${(data.username || '').replace('@', '')}`;
    
    case 'paypal':
      return `https://paypal.me/${data.email || ''}${data.amount ? '/' + data.amount : ''}`;
    
    case 'bitcoin':
      return `bitcoin:${data.walletAddress || ''}${data.amount ? '?amount=' + data.amount : ''}`;
    
    case 'ethereum':
      return `ethereum:${data.walletAddress || ''}${data.amount ? '?value=' + data.amount : ''}`;
    
    case 'appstore':
      return `https://apps.apple.com/app/id${data.appId || ''}`;
    
    case 'playstore':
      return `https://play.google.com/store/apps/details?id=${data.appId || ''}`;
    
    default:
      return '';
  }
}
