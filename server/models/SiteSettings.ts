import mongoose, { Schema, Document } from 'mongoose';

export interface ISiteSettings extends Document {
  navbar: {
    logoUrl?: string;
    logoHeight?: number;
    brandName?: string;
    tagline?: string;
    hotline?: string;
  };
  cardAppearance: {
    imageRatio?: string;
    borderRadius?: string;
    shadow?: string;
    hoverEffect?: string;
    showSpecs?: boolean;
    showWarrantyBadge?: boolean;
    imageAspectRatio?: string;
    shadowIntensity?: string;
    showKeySpecs?: boolean;
  };
  homepageSections: Array<{
    id: string;
    name: string;
    title?: string;
    subtitle?: string;
    isVisible: boolean;
    order: number;
  }>;
  footer: {
    aboutText?: string;
    hotline?: string;
    email?: string;
    openingHours?: string;
    branch1Title?: string;
    branch1?: string;
    branch1Phone?: string;
    branch2Title?: string;
    branch2?: string;
    branch2Phone?: string;
    storeAddress?: string;
    showAcceptedPayments?: boolean;
    tradeLicense?: string;
    taxId?: string;
    copyright?: string;
    copyrightText?: string;
    socialLinks?: {
      facebook?: string;
      youtube?: string;
      instagram?: string;
      whatsapp?: string;
    };
  };
  updatedAt: Date;
}

const siteSettingsSchema = new Schema<ISiteSettings>(
  {
    navbar: {
      logoUrl: { type: String, default: '' },
      logoHeight: { type: Number, default: 42 },
      brandName: { type: String, default: 'MY COMPUTER' },
      tagline: { type: String, default: 'Leading Tech Retailer' },
      hotline: { type: String, default: '16789' },
    },
    cardAppearance: {
      imageRatio: { type: String, default: '4/3' },
      borderRadius: { type: String, default: 'rounded-2xl' },
      shadow: { type: String, default: 'shadow-xs' },
      hoverEffect: { type: String, default: 'tilt' },
      showSpecs: { type: Boolean, default: true },
      showWarrantyBadge: { type: Boolean, default: true },
    },
    homepageSections: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        title: { type: String, default: '' },
        subtitle: { type: String, default: '' },
        isVisible: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
      },
    ],
    footer: {
      aboutText: {
        type: String,
        default:
          'My Computer is Bangladesh’s premier technology destination. We deliver top-tier Smart Cameras, Enterprise Networking, Licensed Software, Servers, High-Speed Storage, Accessories, Gadgets & Gaming Gear with unmatched official warranty support.',
      },
      hotline: { type: String, default: '+8801400523305' },
      email: { type: String, default: 'salesmycomputer2025@gmail.com' },
      openingHours: { type: String, default: 'প্রতিদিন: সকাল ১০:০০ - রাত ৮:০০' },
      branch1Title: { type: String, default: 'সাতক্ষীরা ব্রাঞ্চ' },
      branch1: { type: String, default: 'সাতক্ষীরা নারিকেল তলা ট্রাক স্ট্যান্ডের অপোজিট সাইডে' },
      branch1Phone: { type: String, default: '+880 1400-523305' },
      branch2Title: { type: String, default: 'যশোর ব্রাঞ্চ' },
      branch2: { type: String, default: 'যশোর জেস টাওয়ার লিফটের ৪' },
      branch2Phone: { type: String, default: '+880 1400-523305' },
      storeAddress: { type: String, default: 'সাতক্ষীরা নারিকেল তলা ট্রাক স্ট্যান্ডের অপোজিট সাইডে | যশোর জেস টাওয়ার লিফটের ৪' },
      showAcceptedPayments: { type: Boolean, default: false },
      tradeLicense: { type: String, default: 'TRAD/DNCC/024881/2023' },
      taxId: { type: String, default: '748192038102' },
      copyright: { type: String, default: 'My Computer BD Ltd. All Rights Reserved.' },
      copyrightText: { type: String, default: '© 2026 My Computer BD Ltd. All Rights Reserved.' },
      socialLinks: {
        facebook: { type: String, default: 'https://facebook.com' },
        youtube: { type: String, default: 'https://youtube.com' },
        instagram: { type: String, default: '' },
        whatsapp: { type: String, default: '+8801400523305' },
      },
    },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, strict: false }
);

export const SiteSettings = mongoose.models.SiteSettings || mongoose.model<ISiteSettings>('SiteSettings', siteSettingsSchema);
