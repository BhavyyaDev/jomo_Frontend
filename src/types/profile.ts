import { z } from 'zod';

// Validation schemas
export const addressSchema = z.object({
  street: z.string().min(1, 'Street address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  country: z.string().min(1, 'Country is required'),
  zipCode: z.string().min(1, 'ZIP code is required'),
});

export const colorPaletteSchema = z.object({
  primary: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid hex color format'),
  secondary: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid hex color format'),
  accent: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid hex color format'),
});

export const typographySchema = z.object({
  primary: z.string().min(1, 'Primary font is required'),
  secondary: z.string().min(1, 'Secondary font is required'),
});

export const businessProfileSchema = z.object({
  name: z
    .string()
    .min(1, 'Business name is required')
    .max(100, 'Business name must be less than 100 characters'),
  niche: z
    .string()
    .min(1, 'Business niche is required')
    .max(100, 'Niche must be less than 100 characters'),
  tagline: z
    .string()
    .min(1, 'Tagline is required')
    .max(200, 'Tagline must be less than 200 characters'),
  description: z
    .string()
    .min(1, 'Description is required')
    .max(1000, 'Description must be less than 1000 characters'),
  logo: z.string().optional(),
  colorPalette: colorPaletteSchema,
  typography: typographySchema,
  address: addressSchema.optional(),
  products: z
    .array(z.string())
    .min(1, 'At least one product/service is required'),
});

// Form data types
export type BusinessProfileFormData = z.infer<typeof businessProfileSchema>;
export type AddressFormData = z.infer<typeof addressSchema>;
export type ColorPaletteFormData = z.infer<typeof colorPaletteSchema>;
export type TypographyFormData = z.infer<typeof typographySchema>;

// API types
export interface CreateProfileData extends BusinessProfileFormData {}

export interface UpdateProfileData extends Partial<BusinessProfileFormData> {}

export interface ProfileFilters {
  search?: string;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

// Color accessibility validation
export interface ColorAccessibility {
  isValid: boolean;
  contrastRatio: number;
  wcagLevel: 'AA' | 'AAA' | 'fail';
}

// Image upload types
export interface ImageUploadResult {
  url: string;
  imageFile: File;
  thumbnailUrl?: string;
  width: number;
  height: number;
  size: number;
}

export interface ImageUploadOptions {
  maxSize?: number; // in bytes
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0-1
  format?: 'jpeg' | 'png' | 'webp';
}
