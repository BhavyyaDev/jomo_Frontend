import { atom } from 'recoil';
import type { GalleryItem, GalleryFilters } from '../hooks/useGalleryService';

// Gallery items state
export const galleryItemsState = atom<GalleryItem[]>({
  key: 'galleryItemsState',
  default: [],
});

// Gallery filters state
export const galleryFiltersState = atom<GalleryFilters>({
  key: 'galleryFiltersState',
  default: {
    sortBy: 'createdAt',
    sortOrder: 'desc',
  },
});

// User Profile Data from /api/auth/profile
export interface UserProfileData {
  user: {
    id: string;
    auth0Id: string;
    email: string;
    status: string;
    emailVerified: boolean;
    roles: string[];
    permissions: string[];
    createdAt: string;
    metadata: {
      updated_at: string;
    };
  };
  credits: {
    userId: string;
    defaultCredits: number;
    subscriptionCredits: number;
    reservedCredits: number;
    totalCredits: number;
    availableCredits: number;
    walletExists: boolean;
    lastUpdated: string;
  };
  brands: {
    count: number;
  };
  plan: {
    name: string;
    brands_limit: number;
    tier: string;
  };
}

export const userProfileDataState = atom<UserProfileData | null>({
  key: 'userProfileDataState',
  default: null,
  effects: [
    ({ setSelf, onSet }) => {
      // Initialize from localStorage
      const savedProfile = localStorage.getItem('user_profile_data');
      if (savedProfile) {
        try {
          setSelf(JSON.parse(savedProfile));
        } catch (e) {
          console.error('Failed to parse saved profile:', e);
        }
      }

      // Persist to localStorage on changes
      onSet(newProfile => {
        if (newProfile) {
          localStorage.setItem('user_profile_data', JSON.stringify(newProfile));
        } else {
          localStorage.removeItem('user_profile_data');
        }
      });
    },
  ],
});

// Active Profile/Brand ID with persistence
// Updated to store {id: string, name: string} object instead of just string
export interface ActiveBrand {
  id: string;
  name: string;
}

export const activeProfileIdState = atom<ActiveBrand | null>({
  key: 'activeProfileIdState',
  default: null,
  effects: [
    ({ setSelf, onSet }) => {
      // Initialize from localStorage
      const savedActiveId = localStorage.getItem('activeProfileID');
      if (savedActiveId) {
        try {
          // Try to parse as object first (new format)
          const parsed = JSON.parse(savedActiveId);
          if (
            parsed &&
            typeof parsed === 'object' &&
            parsed.id &&
            parsed.name
          ) {
            setSelf(parsed as ActiveBrand);
          } else {
            // If it's not a valid object, treat it as legacy string format
            // We'll need to fetch the brand name separately or set a placeholder
            setSelf({ id: savedActiveId, name: '' });
          }
        } catch {
          // If JSON parse fails, it's a legacy string ID
          // Store as object with empty name for backward compatibility
          setSelf({ id: savedActiveId, name: '' });
        }
      }

      // Persist to localStorage on changes
      onSet(newBrand => {
        if (newBrand) {
          // Store as JSON object
          localStorage.setItem('activeProfileID', JSON.stringify(newBrand));
        } else {
          localStorage.removeItem('activeProfileID');
        }
      });
    },
  ],
});

// Gallery loading state
export const galleryLoadingState = atom<boolean>({
  key: 'galleryLoadingState',
  default: false,
});

// Selected gallery item for modal
export const selectedGalleryItemState = atom<GalleryItem | null>({
  key: 'selectedGalleryItemState',
  default: null,
});

// Gallery status counts
export const galleryStatusCountsState = atom<{
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  total: number;
}>({
  key: 'galleryStatusCountsState',
  default: {
    pending: 0,
    processing: 0,
    completed: 0,
    failed: 0,
    total: 0,
  },
});

// Theme state with localStorage persistence
export const themeState = atom<'light' | 'dark'>({
  key: 'themeState',
  default: 'light',
  effects: [
    ({ setSelf, onSet }) => {
      // Initialize from localStorage or system preference
      const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
      if (savedTheme) {
        setSelf(savedTheme);
      } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setSelf('dark');
      }

      // Persist to localStorage on changes
      onSet(newTheme => {
        localStorage.setItem('theme', newTheme);

        // Apply theme to document
        const root = window.document.documentElement;
        if (newTheme === 'dark') {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      });
    },
  ],
});

// User state
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'user' | 'admin';
  createdAt: Date;
  lastLoginAt: Date;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

export const authState = atom<AuthState>({
  key: 'authState',
  default: {
    user: null,
    isLoading: false,
    isAuthenticated: false,
    error: null,
  },
});

// Business Profile state
export interface BusinessProfile {
  id: string;
  userId: string;
  name: string;
  tagline: string;
  description: string;
  logo?: string;
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
  };
  typography: {
    primary: string;
    secondary: string;
  };
  address?: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
  products: string[];
  createdAt: Date;
  updatedAt: Date;
}

export const businessProfilesState = atom<BusinessProfile[]>({
  key: 'businessProfilesState',
  default: [
    {
      id: 'profile-demo-1',
      userId: 'user-demo-456',
      name: 'Tech Startup',
      tagline: 'Innovation at its finest',
      description: 'A cutting-edge technology startup focused on AI solutions',
      logo: 'https://picsum.photos/100/100?random=1',
      colorPalette: {
        primary: '#0ea5e9',
        secondary: '#64748b',
        accent: '#f59e0b',
      },
      typography: {
        primary: 'Inter',
        secondary: 'Poppins',
      },
      address: {
        street: '123 Tech Street',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        zipCode: '94105',
      },
      products: ['AI Solutions', 'Machine Learning', 'Data Analytics'],
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-15'),
    },
    {
      id: 'profile-demo-2',
      userId: 'user-demo-456',
      name: 'Creative Agency',
      tagline: 'Bringing ideas to life',
      description:
        'A full-service creative agency specializing in brand design',
      colorPalette: {
        primary: '#8b5cf6',
        secondary: '#64748b',
        accent: '#f59e0b',
      },
      typography: {
        primary: 'Poppins',
        secondary: 'Inter',
      },
      products: ['Brand Design', 'Web Development', 'Marketing'],
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-01-20'),
    },
  ],
});

export const selectedProfileState = atom<BusinessProfile | null>({
  key: 'selectedProfileState',
  default: null,
});

// Credits state
export const creditBalanceState = atom<number>({
  key: 'creditBalanceState',
  default: 0, // Demo credit balance
});

export interface CreditTransaction {
  id: string;
  userId: string;
  type: 'earned' | 'spent' | 'refunded';
  amount: number;
  description: string;
  relatedJobId?: string;
  createdAt: Date;
}

export const creditTransactionsState = atom<CreditTransaction[]>({
  key: 'creditTransactionsState',
  default: [],
});

// Subscription state
export interface Subscription {
  id: string;
  userId: string;
  plan: 'free' | 'basic' | 'pro' | 'enterprise';
  status: 'active' | 'cancelled' | 'expired' | 'past_due';
  creditsPerMonth: number;
  maxProfiles: number;
  features: string[];
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  razorpaySubscriptionId?: string;
  razorpayCustomerId?: string;
  cancelAtPeriodEnd?: boolean;
  trialEnd?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const subscriptionState = atom<Subscription | null>({
  key: 'subscriptionState',
  default: null,
});

// Generation jobs state (for tracking poster generation)
export interface GenerationJob {
  id: string;
  userId: string;
  profileId: string;
  templateId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  creditsUsed: number;
  result?: {
    imageUrl: string;
    downloadUrls: Record<string, string>;
  };
  error?: string;
  createdAt: Date;
  completedAt?: Date;
}

export const generationJobsState = atom<GenerationJob[]>({
  key: 'generationJobsState',
  default: [
    {
      id: 'job_001',
      userId: 'user-demo-456',
      profileId: 'profile-demo-1',
      templateId: 'template-business-1',
      status: 'completed',
      progress: 100,
      creditsUsed: 5,
      result: {
        imageUrl: 'https://picsum.photos/800/800?random=1',
        downloadUrls: {
          original: 'https://picsum.photos/800/800?random=1',
          high: 'https://picsum.photos/800/800?random=1&quality=90',
          medium: 'https://picsum.photos/800/800?random=1&quality=70',
          low: 'https://picsum.photos/800/800?random=1&quality=50',
        },
      },
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000 + 30000), // 30 seconds later
    },
    {
      id: 'job_002',
      userId: 'user-demo-456',
      profileId: 'profile-demo-1',
      templateId: 'template-festival-1',
      status: 'processing',
      progress: 75,
      creditsUsed: 3,
      createdAt: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
    },
    {
      id: 'job_003',
      userId: 'user-demo-456',
      profileId: 'profile-demo-1',
      templateId: 'template-social-1',
      status: 'completed',
      progress: 100,
      creditsUsed: 4,
      result: {
        imageUrl: 'https://picsum.photos/800/800?random=2',
        downloadUrls: {
          original: 'https://picsum.photos/800/800?random=2',
          high: 'https://picsum.photos/800/800?random=2&quality=90',
          medium: 'https://picsum.photos/800/800?random=2&quality=70',
          low: 'https://picsum.photos/800/800?random=2&quality=50',
        },
      },
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000 + 45000), // 45 seconds later
    },
    {
      id: 'job_004',
      userId: 'user-demo-456',
      profileId: 'profile-demo-1',
      templateId: 'template-business-2',
      status: 'pending',
      progress: 0,
      creditsUsed: 6,
      createdAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    },
    {
      id: 'job_005',
      userId: 'user-demo-456',
      profileId: 'profile-demo-1',
      templateId: 'template-festival-2',
      status: 'failed',
      progress: 0,
      creditsUsed: 3,
      error: 'Template processing failed',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    },
  ],
});

// Template state
export interface Template {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  previewUrl: string;
  aspectRatio: string;
  tags: string[];
  category: string;
  complexity: 'simple' | 'medium' | 'complex';
  popularity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TemplateFilters {
  search?: string;
  category?: string;
  tags?: string[];
  complexity?: 'simple' | 'medium' | 'complex';
  aspectRatio?: string;
  sortBy?: 'popularity' | 'newest' | 'name';
  sortOrder?: 'asc' | 'desc';
  festivals?: string[];
  businessTypes?: string[];
  colors?: string[];
  selectedTags?: string[];
}

// Masonry layout state interface
export interface MasonryState {
  columnCount: number;
  itemHeights: Map<string, number>;
  scrollPosition: number;
  isSticky: boolean;
}

export const templatesState = atom<Template[]>({
  key: 'templatesState',
  default: [],
});

export const templateFiltersState = atom<TemplateFilters>({
  key: 'templateFiltersState',
  default: {
    sortBy: 'newest',
    sortOrder: 'desc',
    tags: ['christmas'],
  },
});

export const templateLoadingState = atom<boolean>({
  key: 'templateLoadingState',
  default: false,
});

export const selectedTemplateState = atom<Template | null>({
  key: 'selectedTemplateState',
  default: null,
});

// Enhanced filter atoms
export const enhancedTemplateFiltersState = atom<TemplateFilters>({
  key: 'enhancedTemplateFiltersState',
  default: {
    sortBy: 'popularity',
    sortOrder: 'desc',
    festivals: [],
    businessTypes: [],
    colors: [],
    selectedTags: [],
  },
});

export const selectedFilterTagsState = atom<string[]>({
  key: 'selectedFilterTagsState',
  default: [],
});

export const filterCategoriesState = atom<string[]>({
  key: 'filterCategoriesState',
  default: ['festivals', 'business', 'colors'],
});

// Masonry layout state atoms
export const masonryLayoutState = atom<MasonryState>({
  key: 'masonryLayoutState',
  default: {
    columnCount: 3,
    itemHeights: new Map(),
    scrollPosition: 0,
    isSticky: false,
  },
});

export const stickyHeaderState = atom<boolean>({
  key: 'stickyHeaderState',
  default: false,
});

export const templateResultsCountState = atom<number>({
  key: 'templateResultsCountState',
  default: 0,
});

export const templateSearchLoadingState = atom<boolean>({
  key: 'templateSearchLoadingState',
  default: false,
});

// Brand Creation Flow State
export interface BrandFormData {
  // Step 1
  niche: string;

  // Step 2
  businessName: string;

  // Step 3
  tagline: string;

  // Step 4
  description: string;

  // Step 5-6
  logoChoice: 'upload' | 'generate' | '';
  logo?: string;
  logoStyle?: string;

  // Step 7-8
  colorPaletteChoice: 'custom' | 'suggested' | '';
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
  };

  // Step 9
  typography: {
    primary: string;
    secondary: string;
  };

  // Step 10
  products: string[];

  // Step 11
  includeAddress: boolean;
  address?: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
}

export interface BrandDraft {
  formData: BrandFormData;
  currentStep: number;
  timestamp: number;
  mode: 'create' | 'edit';
  brandId?: string;
}

const initialBrandFormData: BrandFormData = {
  niche: '',
  businessName: '',
  tagline: '',
  description: '',
  logoChoice: '',
  logo: undefined,
  logoStyle: undefined,
  colorPaletteChoice: '',
  colorPalette: {
    primary: '#3B82F6',
    secondary: '#64748b',
    accent: '#f59e0b',
  },
  typography: {
    primary: 'Inter',
    secondary: 'Roboto',
  },
  products: [],
  includeAddress: false,
  address: undefined,
};

export const brandFormState = atom<BrandFormData>({
  key: 'brandFormState',
  default: initialBrandFormData,
});

export const brandCurrentStepState = atom<number>({
  key: 'brandCurrentStepState',
  default: 0,
});

export const brandLoadingState = atom<boolean>({
  key: 'brandLoadingState',
  default: false,
});

export const brandSavingState = atom<boolean>({
  key: 'brandSavingState',
  default: false,
});

export const brandValidationErrorsState = atom<Record<string, string>>({
  key: 'brandValidationErrorsState',
  default: {},
});

export const brandDraftState = atom<BrandDraft | null>({
  key: 'brandDraftState',
  default: null,
});
