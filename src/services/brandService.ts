import { toast } from 'sonner';
import { profileService } from './profileService';
import type { BusinessProfile } from '../state/atoms';
import type { BrandFormData } from '../state/atoms';
import { suggestionCache } from './suggestionCache';

// Type for callApi function
type CallApiFunction = <T>(url: string, options?: RequestInit) => Promise<T>;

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
  niche: string;
  description: string;
  style: string;
  additionalContext?: string; // Optional: logoPrompt
  referenceImage?: File; // Optional: logoReference
}

interface LogoGenerationResponse {
  url: string;
  id: string;
}

// Fallback Data Constants
const FALLBACK_BUSINESS_NAMES: Record<string, string[]> = {
  tech: ['TechVision', 'InnovateLab', 'CodeCraft', 'DigitalPulse', 'ByteWorks'],
  food: [
    'Flavor Haven',
    'Tasty Bites',
    'Culinary Corner',
    'Fresh Feast',
    'Savory Spot',
  ],
  fashion: [
    'Style Studio',
    'Chic Boutique',
    'Fashion Forward',
    'Trendy Threads',
    'Elegant Edge',
  ],
  health: [
    'Wellness Hub',
    'Vitality Center',
    'Health First',
    'FitLife',
    'Pure Balance',
  ],
  education: [
    'Learn Plus',
    'Knowledge Hub',
    'EduVision',
    'Bright Minds',
    'Scholar Point',
  ],
  finance: [
    'Wealth Wise',
    'Capital Growth',
    'Finance Pro',
    'Money Matters',
    'Invest Smart',
  ],
  'real-estate': [
    'Property Plus',
    'Dream Homes',
    'Estate Vision',
    'Realty Pro',
    'Home Finder',
  ],
  creative: [
    'Creative Studio',
    'Design Lab',
    'Art House',
    'Vision Works',
    'Pixel Perfect',
  ],
  retail: [
    'Shop Smart',
    'Retail Hub',
    'Market Place',
    'Store Front',
    'Buy Better',
  ],
  other: [
    'Business Pro',
    'Enterprise Hub',
    'Success Partners',
    'Growth Solutions',
    'Prime Services',
  ],
};

const FALLBACK_TAGLINES: Record<string, string[]> = {
  tech: [
    'Innovation at its finest',
    'Building the future, today',
    'Technology that empowers',
    'Smart solutions for modern problems',
    'Where ideas meet execution',
  ],
  food: [
    'Taste the difference',
    'Fresh flavors, happy moments',
    'Crafted with love',
    'Where quality meets taste',
    'Your daily dose of delicious',
  ],
  fashion: [
    'Style that speaks',
    'Fashion for every moment',
    'Elegance redefined',
    'Your style, your story',
    'Where trends meet tradition',
  ],
  health: [
    'Your health, our priority',
    'Wellness for life',
    'Healthy living made easy',
    'Transform your wellbeing',
    'Better health, better life',
  ],
  education: [
    'Learning without limits',
    'Empowering minds',
    'Education for tomorrow',
    'Knowledge that transforms',
    'Your success starts here',
  ],
  finance: [
    'Your financial partner',
    'Smart money decisions',
    'Building wealth together',
    'Financial freedom awaits',
    'Invest in your future',
  ],
  'real-estate': [
    'Your dream home awaits',
    'Properties that inspire',
    'Home is where life begins',
    'Finding your perfect space',
    'Real estate made simple',
  ],
  creative: [
    'Creativity unleashed',
    'Design that inspires',
    'Your vision, our craft',
    'Art meets innovation',
    'Creating memorable experiences',
  ],
  retail: [
    'Shop with confidence',
    'Quality you can trust',
    'Your shopping destination',
    'Great products, great prices',
    'Where shopping meets satisfaction',
  ],
  default: [
    'Excellence in every detail',
    'Your trusted partner',
    'Quality you can count on',
    'Making a difference',
    'Built for success',
  ],
};

const FALLBACK_COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'ocean',
    name: 'Ocean Breeze',
    colors: { primary: '#0ea5e9', secondary: '#0284c7', accent: '#06b6d4' },
  },
  {
    id: 'sunset',
    name: 'Sunset Glow',
    colors: { primary: '#f97316', secondary: '#ea580c', accent: '#fb923c' },
  },
  {
    id: 'forest',
    name: 'Forest Green',
    colors: { primary: '#22c55e', secondary: '#16a34a', accent: '#4ade80' },
  },
  {
    id: 'royal',
    name: 'Royal Purple',
    colors: { primary: '#8b5cf6', secondary: '#7c3aed', accent: '#a78bfa' },
  },
  {
    id: 'elegant',
    name: 'Elegant Black',
    colors: { primary: '#1f2937', secondary: '#374151', accent: '#6b7280' },
  },
  {
    id: 'vibrant',
    name: 'Vibrant Pink',
    colors: { primary: '#ec4899', secondary: '#db2777', accent: '#f472b6' },
  },
];

const FALLBACK_FONT_PAIRS: FontPair[] = [
  { id: '1', name: 'Modern Sans', primary: 'Inter', secondary: 'Roboto' },
  {
    id: '2',
    name: 'Classic Serif',
    primary: 'Playfair Display',
    secondary: 'Lora',
  },
  {
    id: '3',
    name: 'Tech Forward',
    primary: 'Space Grotesk',
    secondary: 'JetBrains Mono',
  },
  { id: '4', name: 'Elegant', primary: 'Cormorant', secondary: 'Montserrat' },
  { id: '5', name: 'Friendly', primary: 'Poppins', secondary: 'Open Sans' },
  {
    id: '6',
    name: 'Bold Statement',
    primary: 'Bebas Neue',
    secondary: 'Raleway',
  },
];

const FALLBACK_PRODUCTS: Record<string, string[]> = {
  tech: [
    'Software Development',
    'Web Design',
    'Mobile Apps',
    'Cloud Solutions',
    'IT Consulting',
  ],
  food: [
    'Catering',
    'Meal Prep',
    'Bakery Items',
    'Beverages',
    'Specialty Dishes',
  ],
  fashion: [
    'Clothing',
    'Accessories',
    'Custom Tailoring',
    'Fashion Consulting',
    'Alterations',
  ],
  health: [
    'Personal Training',
    'Nutrition Consulting',
    'Wellness Programs',
    'Fitness Classes',
    'Health Coaching',
  ],
  education: [
    'Online Courses',
    'Tutoring',
    'Workshops',
    'Certification Programs',
    'Training Sessions',
  ],
  finance: [
    'Financial Planning',
    'Investment Advisory',
    'Tax Consulting',
    'Wealth Management',
    'Insurance Services',
  ],
  'real-estate': [
    'Property Sales',
    'Rentals',
    'Property Management',
    'Real Estate Consulting',
    'Home Staging',
  ],
  creative: [
    'Graphic Design',
    'Branding',
    'Photography',
    'Video Production',
    'Content Creation',
  ],
  retail: [
    'Product Sales',
    'Online Store',
    'Wholesale',
    'Custom Orders',
    'Gift Items',
  ],
  other: ['Consulting', 'Services', 'Products', 'Solutions', 'Support'],
};

class BrandService {
  private baseUrl = import.meta.env.VITE_API_BASE_URL;

  // Suggestions APIs with fallback
  async getBusinessNameSuggestions(
    niche: string,
    callApi: CallApiFunction
  ): Promise<string[]> {
    // Check cache first
    const cached = suggestionCache.get<string[]>('business-names', { niche });
    if (cached) {
      return cached;
    }

    // Deduplicate simultaneous requests
    return suggestionCache.dedupe(`business-names:${niche}`, async () => {
      try {
        const data: BusinessNameSuggestion = await callApi(
          `${this.baseUrl}/api/suggestions/business-names`,
          {
            method: 'POST',
            body: JSON.stringify({ niche }),
          }
        );

        // Cache the result
        suggestionCache.set('business-names', { niche }, data.suggestions);
        return data.suggestions;
      } catch (error) {
        console.warn('[DEV] Business name API failed, using fallback', error);
        toast.error('Server issues detected. Loading demo suggestions');
        const fallback = this.getFallbackBusinessNames(niche);
        // Cache fallback too (so we don't retry failed requests)
        suggestionCache.set('business-names', { niche }, fallback);
        return fallback;
      }
    });
  }

  async getTaglineSuggestions(
    niche: string,
    businessName: string,
    callApi: CallApiFunction
  ): Promise<string[]> {
    // Check cache first
    const cached = suggestionCache.get<string[]>('taglines', {
      niche,
      businessName,
    });
    if (cached) {
      return cached;
    }

    // Deduplicate simultaneous requests
    return suggestionCache.dedupe(
      `taglines:${niche}:${businessName}`,
      async () => {
        try {
          const data: TaglineSuggestion = await callApi(
            `${this.baseUrl}/api/suggestions/taglines`,
            {
              method: 'POST',
              body: JSON.stringify({ niche, businessName }),
            }
          );

          // Cache the result
          suggestionCache.set(
            'taglines',
            { niche, businessName },
            data.suggestions
          );
          return data.suggestions;
        } catch (error) {
          console.warn('[DEV] Tagline API failed, using fallback', error);
          toast.error('Server issues detected. Loading demo suggestions');
          const fallback = this.getFallbackTaglines(niche);
          suggestionCache.set('taglines', { niche, businessName }, fallback);
          return fallback;
        }
      }
    );
  }

  async getColorPalettes(
    niche: string,
    callApi: CallApiFunction
  ): Promise<ColorPalette[]> {
    // Check cache first
    const cached = suggestionCache.get<ColorPalette[]>('color-palettes', {
      niche,
    });
    if (cached) {
      return cached;
    }

    // Deduplicate simultaneous requests
    return suggestionCache.dedupe(`color-palettes:${niche}`, async () => {
      try {
        const data: { palettes: ColorPalette[] } = await callApi(
          `${this.baseUrl}/api/suggestions/color-palettes`,
          {
            method: 'POST',
            body: JSON.stringify({ niche }),
          }
        );

        // Cache the result
        suggestionCache.set('color-palettes', { niche }, data.palettes);
        return data.palettes;
      } catch (error) {
        console.warn('[DEV] Color palette API failed, using fallback', error);
        toast.error('Server issues detected. Loading demo suggestions');
        const fallback = this.getFallbackColorPalettes();
        suggestionCache.set('color-palettes', { niche }, fallback);
        return fallback;
      }
    });
  }

  async getFontPairs(callApi: CallApiFunction): Promise<FontPair[]> {
    // Check cache first (font pairs don't depend on niche)
    const cached = suggestionCache.get<FontPair[]>('font-pairs', {});
    if (cached) {
      return cached;
    }

    // Deduplicate simultaneous requests
    return suggestionCache.dedupe('font-pairs', async () => {
      try {
        const data: { fontPairs: FontPair[] } = await callApi(
          `${this.baseUrl}/api/suggestions/font-pairs`,
          {
            method: 'POST',
          }
        );

        // Cache the result
        suggestionCache.set('font-pairs', {}, data.fontPairs);
        return data.fontPairs;
      } catch (error) {
        console.warn('[DEV] Font pairs API failed, using fallback', error);
        toast.error('Server issues detected. Loading demo suggestions');
        const fallback = this.getFallbackFontPairs();
        suggestionCache.set('font-pairs', {}, fallback);
        return fallback;
      }
    });
  }

  async getProductSuggestions(
    niche: string,
    callApi: CallApiFunction
  ): Promise<string[]> {
    // Check cache first
    const cached = suggestionCache.get<string[]>('products', { niche });
    if (cached) {
      return cached;
    }

    // Deduplicate simultaneous requests
    return suggestionCache.dedupe(`products:${niche}`, async () => {
      try {
        const data: ProductSuggestion = await callApi(
          `${this.baseUrl}/api/suggestions/products`,
          {
            method: 'POST',
            body: JSON.stringify({ niche }),
          }
        );

        // Cache the result
        suggestionCache.set('products', { niche }, data.products);
        return data.products;
      } catch (error) {
        console.warn('[DEV] Products API failed, using fallback', error);
        toast.error('Server issues detected. Loading demo suggestions');
        const fallback = this.getFallbackProducts(niche);
        suggestionCache.set('products', { niche }, fallback);
        return fallback;
      }
    });
  }

  async generateLogo(
    request: LogoGenerationRequest,
    callApi: CallApiFunction
  ): Promise<string> {
    try {
      // If there's a reference image, we need to use FormData
      if (request.referenceImage) {
        const formData = new FormData();
        formData.append('businessName', request.businessName);
        formData.append('niche', request.niche);
        formData.append('description', request.description);
        formData.append('style', request.style);

        if (request.additionalContext) {
          formData.append('additionalContext', request.additionalContext);
        }

        formData.append('referenceImage', request.referenceImage);

        const data: LogoGenerationResponse = await callApi(
          `${this.baseUrl}/api/suggestions/generate/logo`,
          {
            method: 'POST',
            body: formData,
            // Don't set Content-Type header - browser will set it with boundary for FormData
            headers: undefined,
          }
        );
        return data.url;
      } else {
        // No file, use JSON
        const body: any = {
          businessName: request.businessName,
          niche: request.niche,
          description: request.description,
          style: request.style,
        };

        // Add optional additionalContext if provided
        if (request.additionalContext) {
          body.additionalContext = request.additionalContext;
        }

        const data: LogoGenerationResponse = await callApi(
          `${this.baseUrl}/api/suggestions/generate/logo`,
          {
            method: 'POST',
            body: JSON.stringify(body),
          }
        );
        return data.url;
      }
    } catch (error) {
      console.error('Logo generation failed', error);
      throw error; // Don't fallback for logo generation
    }
  }

  // Upload logo using ImageKit (same approach as ProfileForm)
  async uploadLogo(
    file: File,
    callApi: CallApiFunction
  ): Promise<string | null> {
    const handleImageKitUpload = (await import('../utils/imageKit')).default;
    const result = await handleImageKitUpload(file, callApi);
    return result ?? null;
  }

  // Brand CRUD operations (reuse existing profile service)
  async createBrand(data: BrandFormData): Promise<BusinessProfile> {
    const profileData = this.convertToProfileFormat(data);
    return profileService.createProfile(profileData);
  }

  async updateBrand(
    id: string,
    data: Partial<BrandFormData>
  ): Promise<BusinessProfile> {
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
