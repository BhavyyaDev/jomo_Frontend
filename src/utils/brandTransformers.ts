/**
 * Brand Data Transformation Utilities
 * Handles conversion between form data and API formats
 */

import type { BrandFormData } from '../state/atoms';

/**
 * Product item interface for form data
 */
export interface ProductItem {
  id: string;
  name: string;
  description?: string;
}

/**
 * Brand creation form interface (extended from BrandFormData)
 */
export interface BrandCreationForm extends Omit<BrandFormData, 'products'> {
  logoMode?: 'upload' | 'generate';
  logoFile?: File | null; // Uploaded logo file
  logoPrompt?: string; // Advanced parameter: additionalContext
  logoReference?: File | null; // Advanced parameter: reference image
  logoPreview?: string | null;
  productStyle?: string; // Product style/category description
  products: ProductItem[];
}

/**
 * API request format for creating a brand profile
 * This matches the CreateProfileData interface expected by useProfileService
 */
export interface CreateProfileAPIRequest {
  name: string;
  niche: string;
  tagline: string;
  description: string;
  logo?: string;
  logoPrompt?: string; // Advanced parameter
  logoReference?: File; // Advanced parameter
  colorPalette?: {
    primary: string;
    secondary: string;
    accent: string;
  };
  typography?: { primary: string; secondary: string };
  products: string[];
  address?: {
    street: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  };
}

/**
 * Transform form data to API request format
 * Converts BrandCreationForm to the format expected by the backend API
 *
 * @param formData - The brand creation form data
 * @returns API request object
 */
export function transformFormDataToAPI(
  formData: BrandCreationForm
): CreateProfileAPIRequest {
  const apiData: CreateProfileAPIRequest = {
    name: formData.businessName,
    niche: formData.niche,
    tagline: formData.tagline,
    description: formData.description,
    logo: formData.logo || formData.logoPreview || undefined,
    products: formData.products.map(p => p.name), // Convert ProductItem[] to string[]
    address: formData.address, // Include address if provided
  };

  // Only include colorPalette if values are provided
  if (
    formData.colorPalette &&
    (formData.colorPalette.primary ||
      formData.colorPalette.secondary ||
      formData.colorPalette.accent)
  ) {
    apiData.colorPalette = formData.colorPalette;
  }

  // Only include typography if values are provided
  if (
    formData.typography &&
    (formData.typography.primary || formData.typography.secondary)
  ) {
    apiData.typography = formData.typography;
  }

  // Add advanced logo parameters if provided
  if (formData.logoPrompt) {
    apiData.logoPrompt = formData.logoPrompt;
  }

  if (formData.logoReference) {
    apiData.logoReference = formData.logoReference;
  }

  return apiData;
}

/**
 * API response format from backend
 */
export interface ApiProfile {
  _id: string;
  userId: string;
  name: string;
  niche: string;
  tagline: string;
  description: string;
  logo?: string;
  colorPalette: Array<{
    name: string;
    hex: string;
    _id: string;
  }>;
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
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Transform API response to form data format
 * Converts backend API response to BrandCreationForm format
 *
 * @param apiProfile - The API profile response
 * @returns Form data object
 */
export function transformAPIToFormData(
  apiProfile: ApiProfile
): BrandCreationForm {
  return {
    niche: apiProfile.niche || '',
    businessName: apiProfile.name,
    tagline: apiProfile.tagline,
    description: apiProfile.description,
    logoChoice: apiProfile.logo ? 'upload' : '',
    logo: apiProfile.logo,
    logoMode: apiProfile.logo ? 'upload' : undefined,
    logoPreview: apiProfile.logo || null,
    colorPaletteChoice: 'custom',
    colorPalette: {
      primary: apiProfile.colorPalette[0]?.hex || '',
      secondary: apiProfile.colorPalette[1]?.hex || '',
      accent: apiProfile.colorPalette[2]?.hex || '',
    },
    typography: {
      primary: apiProfile.typography.primary || '',
      secondary: apiProfile.typography.secondary || '',
    },
    products: apiProfile.products.map((name, index) => ({
      id: `product-${index}`,
      name,
    })),
    includeAddress: !!apiProfile.address,
    address: apiProfile.address,
  };
}

/**
 * Validate that API request has correct format
 * Used for testing and debugging
 *
 * @param apiData - The API request data to validate
 * @returns true if valid, throws error if invalid
 */
export function validateAPIFormat(apiData: CreateProfileAPIRequest): boolean {
  // Check colorPalette if provided - allow partial values
  if (apiData.colorPalette) {
    if (typeof apiData.colorPalette !== 'object') {
      throw new Error('colorPalette must be an object');
    }
    // At least one color should be provided if colorPalette exists
    if (
      !apiData.colorPalette.primary &&
      !apiData.colorPalette.secondary &&
      !apiData.colorPalette.accent
    ) {
      throw new Error('colorPalette must have at least one color value');
    }
  }

  // Check typography if provided - allow partial values
  if (apiData.typography) {
    if (typeof apiData.typography !== 'object') {
      throw new Error('typography must be an object');
    }
    // At least one font should be provided if typography exists
    if (!apiData.typography.primary && !apiData.typography.secondary) {
      throw new Error('typography must have at least one font value');
    }
  }

  // Check products is array of strings
  if (!Array.isArray(apiData.products)) {
    throw new Error('products must be an array');
  }

  if (apiData.products.some(p => typeof p !== 'string')) {
    throw new Error('products must be an array of strings');
  }

  return true;
}
