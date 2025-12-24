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
  logoPrompt?: string; // Advanced parameter: additionalContext
  logoReference?: File; // Advanced parameter: reference image
  logoPreview?: string | null;
  products: ProductItem[];
}

/**
 * API request format for creating a brand profile
 * This matches the CreateProfileData interface expected by useProfileService
 */
export interface CreateProfileAPIRequest {
  name: string;
  tagline: string;
  description: string;
  logo?: string;
  logoPrompt?: string; // Advanced parameter
  logoReference?: File; // Advanced parameter
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
  };
  typography: { primary: string; secondary: string };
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
    tagline: formData.tagline,
    description: formData.description,
    logo: formData.logo || formData.logoPreview || undefined,
    colorPalette: formData.colorPalette, // Use the colorPalette from form
    typography: formData.typography, // Use the typography from form
    products: formData.products.map(p => p.name), // Convert ProductItem[] to string[]
    address: formData.address, // Include address if provided
  };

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
    niche: '', // Not stored in API, would need to be tracked separately
    businessName: apiProfile.name,
    tagline: apiProfile.tagline,
    description: apiProfile.description,
    logoChoice: apiProfile.logo ? 'upload' : '',
    logo: apiProfile.logo,
    logoMode: apiProfile.logo ? 'upload' : undefined,
    logoPreview: apiProfile.logo || null,
    colorPaletteChoice: 'custom',
    colorPalette: {
      primary: apiProfile.colorPalette[0]?.hex || '#3B82F6',
      secondary: apiProfile.colorPalette[1]?.hex || '#64748b',
      accent: apiProfile.colorPalette[2]?.hex || '#f59e0b',
    },
    typography: {
      primary: apiProfile.typography.primary || 'Inter',
      secondary: apiProfile.typography.secondary || 'Roboto',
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
  // Check colorPalette is an object with required properties
  if (
    !apiData.colorPalette ||
    typeof apiData.colorPalette !== 'object' ||
    !apiData.colorPalette.primary ||
    !apiData.colorPalette.secondary ||
    !apiData.colorPalette.accent
  ) {
    throw new Error(
      'colorPalette must be an object with primary, secondary, and accent properties'
    );
  }

  // Check typography has required properties
  if (
    !apiData.typography ||
    typeof apiData.typography !== 'object' ||
    !apiData.typography.primary ||
    !apiData.typography.secondary
  ) {
    throw new Error(
      'typography must be an object with primary and secondary properties'
    );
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
