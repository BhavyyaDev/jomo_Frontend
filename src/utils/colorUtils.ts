import type { ColorAccessibility } from '../types/profile';

/**
 * Convert hex color to RGB values
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * Calculate relative luminance of a color
 */
export function getRelativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculate contrast ratio between two colors
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  if (!rgb1 || !rgb2) return 0;

  const l1 = getRelativeLuminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = getRelativeLuminance(rgb2.r, rgb2.g, rgb2.b);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Validate color accessibility against WCAG guidelines
 */
export function validateColorAccessibility(
  foreground: string,
  background: string
): ColorAccessibility {
  const contrastRatio = getContrastRatio(foreground, background);

  let wcagLevel: 'AA' | 'AAA' | 'fail' = 'fail';
  let isValid = false;

  if (contrastRatio >= 7) {
    wcagLevel = 'AAA';
    isValid = true;
  } else if (contrastRatio >= 4.5) {
    wcagLevel = 'AA';
    isValid = true;
  }

  return {
    isValid,
    contrastRatio,
    wcagLevel,
  };
}

/**
 * Generate accessible color variations
 */
export function generateAccessibleVariations(baseColor: string): string[] {
  const rgb = hexToRgb(baseColor);
  if (!rgb) return [];

  const variations: string[] = [];
  
  // Generate lighter and darker variations
  for (let i = 0.1; i <= 0.9; i += 0.1) {
    // Lighter variation
    const lighter = {
      r: Math.min(255, Math.round(rgb.r + (255 - rgb.r) * i)),
      g: Math.min(255, Math.round(rgb.g + (255 - rgb.g) * i)),
      b: Math.min(255, Math.round(rgb.b + (255 - rgb.b) * i)),
    };
    
    // Darker variation
    const darker = {
      r: Math.max(0, Math.round(rgb.r * (1 - i))),
      g: Math.max(0, Math.round(rgb.g * (1 - i))),
      b: Math.max(0, Math.round(rgb.b * (1 - i))),
    };

    variations.push(
      `#${lighter.r.toString(16).padStart(2, '0')}${lighter.g.toString(16).padStart(2, '0')}${lighter.b.toString(16).padStart(2, '0')}`,
      `#${darker.r.toString(16).padStart(2, '0')}${darker.g.toString(16).padStart(2, '0')}${darker.b.toString(16).padStart(2, '0')}`
    );
  }

  return variations;
}

/**
 * Check if a color is light or dark
 */
export function isLightColor(color: string): boolean {
  const rgb = hexToRgb(color);
  if (!rgb) return false;

  const luminance = getRelativeLuminance(rgb.r, rgb.g, rgb.b);
  return luminance > 0.5;
}

/**
 * Get suggested text color (black or white) for a background color
 */
export function getSuggestedTextColor(backgroundColor: string): string {
  return isLightColor(backgroundColor) ? '#000000' : '#FFFFFF';
}