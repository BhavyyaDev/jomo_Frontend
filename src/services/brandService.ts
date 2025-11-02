import { toast } from 'sonner';
import { profileService } from './profileService';
import type { BusinessProfile } from '../state/atoms';
import type { BrandFormData } from '../state/atoms';

// API Response Types
interface BusinessNameSuggestion {
  suggestions: string[];
}

interface TaglineSuggestion {
  suggestions: string[];
}

export interface ColorPalette {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export interface FontPair {
  id: string;
  name: string;
  primary: string;
  secondary: string;
}

interface ProductSuggestion {
  products: string[];
}

interface LogoGenerationRequest {
  businessName: string;
  style: string;
  niche: string;
}

interface LogoGenerationResponse {
  url: string;
  id: string;
}

// Fallback Data Constants
const FALLBACK_BUSINESS_NAMES: Record<string, string[]> = {
  tech: ['TechVision', 'InnovateLab', 'CodeCraft', 'DigitalPulse', 'ByteWorks'],
  food: ['Flavor Haven', 'Tasty Bites', 'Culinary Corner', 'Fresh Feast', 'Savory Spot'],
  fashion: ['Style Studio', 'Chic Boutique', 'Fashion Forward', 'Trendy Threads', 'Elegant Edge'],
  health: ['Wellness Hub', 'Vitality Center', 'Health First', 'FitLife', 'Pure Balance'],
  education: ['Learn Plus', 'Knowledge Hub', 'EduVision', 'Bright Minds', 'Scholar Point'],
  finance: ['Wealth Wise', 'Capital Growth', 'Finance Pro', 'Money Matters', 'Invest Smart'],
  'real-estate': ['Property Plus', 'Dream Homes', 'Estate Vision', 'Realty Pro', 'Home Finder'],
  creative: ['Creative Studio', 'Design Lab', 'Art House', 'Vision Works', 'Pixel Perfect'],
  retail: ['Shop Smart', 'Retail Hub', 'Market Place', 'Store Front', 'Buy Better'],
  other: ['Business Pro', 'Enterprise Hub', 'Success Partners', 'Growth Solutions', 'Prime Services'],
};

const FALLBACK_TAGLINES: Record<string, string[]> = {
  tech: [
    'Innovation at its finest',
    'Building the future, today',
    'Technology that empowers',
    'Smart solutions for modern problems',
    'Where ideas meet execution'
  ],
  food: [
    'Taste the difference',
    'Fresh flavors, happy moments',
    'Crafted with love',
    'Where quality meets taste',
    'Your daily dose of delicious'
  ],
  fashion: [
    'Style that speaks',
    'Fashion for every moment',
    'Elegance redefined',
    'Your style, your story',
    'Where trends meet tradition'
  ],
  health: [
    'Your health, our priority',
    'Wellness for life',
    'Healthy living made easy',
    'Transform your wellbeing',
    'Better health, better life'
  ],
  education: [
    'Learning without limits',
    'Empowering minds',
    'Education for tomorrow',
    'Knowledge that transforms',
    'Your success starts here'
  ],
  finance: [
    'Your financial partner',
    'Smart money decisions',
    'Building wealth together',
    'Financial freedom awaits',
    'Invest in your future'
  ],
  'real-estate': [
    'Your dream home awaits',
    'Properties that inspire',
    'Home is where life begins',
    'Finding your perfect space',
    'Real estate made simple'
  ],
  creative: [
    'Creativity unleashed',
    'Design that inspires',
    'Your vision, our craft',
    'Art meets innovation',
    'Creating memorable experiences'
  ],
  retail: [
    'Shop with confidence',
    'Quality you can trust',
    'Your shopping destination',
    'Great products, great prices',
    'Where shopping meets satisfaction'
  ],
  default: [
    'Excellence in every detail',
    'Your trusted partner',
    'Quality you can count on',
    'Making a difference',
    'Built for success'
  ],
};

const FALLBACK_COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'ocean',
    name: 'Ocean Breeze',
    colors: { primary: '#0ea5e9', secondary: '#0284c7', accent: '#06b6d4' }
  },
  {
    id: 'sunset',
    name: 'Sunset Glow',
    colors: { primary: '#f97316', secondary: '#ea580c', accent: '#fb923c' }
  },
  {
    id: 'forest',
    name: 'Forest Green',
    colors: { primary: '#22c55e', secondary: '#16a34a', accent: '#4ade80' }
  },
  {
    id: 'royal',
    name: 'Royal Purple',
    colors: { primary: '#8b5cf6', secondary: '#7c3aed', accent: '#a78bfa' }
  },
  {
    id: 'elegant',
    name: 'Elegant Black',
    colors: { primary: '#1f2937', secondary: '#374151', accent: '#6b7280' }
  },
  {
    id: 'vibrant',
    name: 'Vibrant Pink',
    colors: { primary: '#ec4899', secondary: '#db2777', accent: '#f472b6' }
  },
];

const FALLBACK_FONT_PAIRS: FontPair[] = [
  { id: '1', name: 'Modern Sans', primary: 'Inter', secondary: 'Roboto' },
  { id: '2', name: 'Classic Serif', primary: 'Playfair Display', secondary: 'Lora' },
  { id: '3', name: 'Tech Forward', primary: 'Space Grotesk', secondary: 'JetBrains Mono' },
  { id: '4', name: 'Elegant', primary: 'Cormorant', secondary: 'Montserrat' },
  { id: '5', name: 'Friendly', primary: 'Poppins', secondary: 'Open Sans' },
  { id: '6', name: 'Bold Statement', primary: 'Bebas Neue', secondary: 'Raleway' },
];

const FALLBACK_PRODUCTS: Record<string, string[]> = {
  tech: ['Software Development', 'Web Design', 'Mobile Apps', 'Cloud Solutions', 'IT Consulting'],
  food: ['Catering', 'Meal Prep', 'Bakery Items', 'Beverages', 'Specialty Dishes'],
  fashion: ['Clothing', 'Accessories', 'Custom Tailoring', 'Fashion Consulting', 'Alterations'],
  health: ['Personal Training', 'Nutrition Consulting', 'Wellness Programs', 'Fitness Classes', 'Health Coaching'],
  education: ['Online Courses', 'Tutoring', 'Workshops', 'Certification Programs', 'Training Sessions'],
  finance: ['Financial Planning', 'Investment Advisory', 'Tax Consulting', 'Wealth Management', 'Insurance Services'],
  'real-estate': ['Property Sales', 'Rentals', 'Property Management', 'Real Estate Consulting', 'Home Staging'],
  creative: ['Graphic Design', 'Branding', 'Photography', 'Video Production', 'Content Creation'],
  retail: ['Product Sales', 'Online Store', 'Wholesale', 'Custom Orders', 'Gift Items'],
  other: ['Consulting', 'Services', 'Products', 'Solutions', 'Support'],
};

class BrandService {
  private baseUrl = import.meta.env.VITE_API_BASE_URL;

  // Suggestions APIs with fallback
  async getBusinessNameSuggestions(niche: string): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/suggestions/business-names`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche }),
      });

      if (!response.ok) throw new Error('API failed');

      const data: BusinessNameSuggestion = await response.json();
      return data.suggestions;
    } catch (error) {
      console.warn('[DEV] Business name API failed, using fallback', error);
      toast.error('Server issues detected. Loading demo suggestions');
      return this.getFallbackBusinessNames(niche);
    }
  }

  async getTaglineSuggestions(niche: string, businessName: string): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/suggestions/taglines`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche, businessName }),
      });

      if (!response.ok) throw new Error('API failed');

      const data: TaglineSuggestion = await response.json();
      return data.suggestions;
    } catch (error) {
      console.warn('[DEV] Tagline API failed, using fallback', error);
      toast.error('Server issues detected. Loading demo suggestions');
      return this.getFallbackTaglines(niche);
    }
  }

  async getColorPalettes(niche: string): Promise<ColorPalette[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/suggestions/color-palettes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche }),
      });

      if (!response.ok) throw new Error('API failed');

      const data = await response.json();
      return data.palettes;
    } catch (error) {
      console.warn('[DEV] Color palette API failed, using fallback', error);
      toast.error('Server issues detected. Loading demo suggestions');
      return this.getFallbackColorPalettes();
    }
  }

  async getFontPairs(): Promise<FontPair[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/suggestions/font-pairs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('API failed');

      const data = await response.json();
      return data.fontPairs;
    } catch (error) {
      console.warn('[DEV] Font pairs API failed, using fallback', error);
      toast.error('Server issues detected. Loading demo suggestions');
      return this.getFallbackFontPairs();
    }
  }

  async getProductSuggestions(niche: string): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/suggestions/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche }),
      });

      if (!response.ok) throw new Error('API failed');

      const data: ProductSuggestion = await response.json();
      return data.products;
    } catch (error) {
      console.warn('[DEV] Products API failed, using fallback', error);
      toast.error('Server issues detected. Loading demo suggestions');
      return this.getFallbackProducts(niche);
    }
  }

  async generateLogo(request: LogoGenerationRequest): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/api/suggestions/generate/logo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) throw new Error('Generation failed');

      const data: LogoGenerationResponse = await response.json();
      return data.url;
    } catch (error) {
      console.error('Logo generation failed', error);
      throw error; // Don't fallback for logo generation
    }
  }

  // Upload logo using ImageKit (same approach as ProfileForm)
  async uploadLogo(file: File, callApi: Function): Promise<string | null> {
    const handleImageKitUpload = (await import('../utils/imageKit')).default;
    return handleImageKitUpload(file, callApi);
  }

  // Brand CRUD operations (reuse existing profile service)
  async createBrand(data: BrandFormData): Promise<BusinessProfile> {
    const profileData = this.convertToProfileFormat(data);
    return profileService.createProfile(profileData);
  }

  async updateBrand(id: string, data: Partial<BrandFormData>): Promise<BusinessProfile> {
    const profileData = this.convertToProfileFormat(data);
    return profileService.updateProfile(id, profileData);
  }

  async getBrand(id: string): Promise<BusinessProfile> {
    return profileService.getProfile(id);
  }

  async getBrands(): Promise<BusinessProfile[]> {
    return profileService.getProfiles();
  }

  // Data conversion methods
  convertToProfileFormat(data: Partial<BrandFormData>): any {
    return {
      name: data.businessName,
      tagline: data.tagline,
      description: data.description,
      logo: data.logo,
      colorPalette: data.colorPalette,
      typography: data.typography,
      products: data.products,
      address: data.includeAddress ? data.address : undefined,
    };
  }

  convertFromProfileFormat(profile: BusinessProfile): BrandFormData {
    return {
      niche: '', // Not stored in profile
      businessName: profile.name,
      tagline: profile.tagline,
      description: profile.description,
      logoChoice: profile.logo ? 'upload' : '',
      logo: profile.logo,
      logoStyle: undefined,
      colorPaletteChoice: 'custom',
      colorPalette: profile.colorPalette,
      typography: profile.typography,
      products: profile.products,
      includeAddress: !!profile.address,
      address: profile.address,
    };
  }

  // Fallback data methods
  private getFallbackBusinessNames(niche: string): string[] {
    return FALLBACK_BUSINESS_NAMES[niche] || FALLBACK_BUSINESS_NAMES.other;
  }

  private getFallbackTaglines(niche: string): string[] {
    return FALLBACK_TAGLINES[niche] || FALLBACK_TAGLINES.default;
  }

  private getFallbackColorPalettes(): ColorPalette[] {
    return FALLBACK_COLOR_PALETTES;
  }

  private getFallbackFontPairs(): FontPair[] {
    return FALLBACK_FONT_PAIRS;
  }

  private getFallbackProducts(niche: string): string[] {
    return FALLBACK_PRODUCTS[niche] || FALLBACK_PRODUCTS.other;
  }
}

export const brandService = new BrandService();
