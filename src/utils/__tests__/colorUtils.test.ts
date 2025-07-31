import {
  hexToRgb,
  getRelativeLuminance,
  getContrastRatio,
  validateColorAccessibility,
  generateAccessibleVariations,
  isLightColor,
  getSuggestedTextColor,
} from '../colorUtils';

describe('colorUtils', () => {
  describe('hexToRgb', () => {
    it('converts valid hex colors to RGB', () => {
      expect(hexToRgb('#FF0000')).toEqual({ r: 255, g: 0, b: 0 });
      expect(hexToRgb('#00FF00')).toEqual({ r: 0, g: 255, b: 0 });
      expect(hexToRgb('#0000FF')).toEqual({ r: 0, g: 0, b: 255 });
      expect(hexToRgb('#FFFFFF')).toEqual({ r: 255, g: 255, b: 255 });
      expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    });

    it('handles hex colors without # prefix', () => {
      expect(hexToRgb('FF0000')).toEqual({ r: 255, g: 0, b: 0 });
    });

    it('returns null for invalid hex colors', () => {
      expect(hexToRgb('invalid')).toBeNull();
      expect(hexToRgb('#GG0000')).toBeNull();
      expect(hexToRgb('#FF00')).toBeNull();
    });
  });

  describe('getRelativeLuminance', () => {
    it('calculates luminance correctly', () => {
      // White should have luminance of 1
      expect(getRelativeLuminance(255, 255, 255)).toBeCloseTo(1, 2);
      
      // Black should have luminance of 0
      expect(getRelativeLuminance(0, 0, 0)).toBeCloseTo(0, 2);
      
      // Red should have lower luminance than white
      const redLuminance = getRelativeLuminance(255, 0, 0);
      expect(redLuminance).toBeGreaterThan(0);
      expect(redLuminance).toBeLessThan(1);
    });
  });

  describe('getContrastRatio', () => {
    it('calculates contrast ratio correctly', () => {
      // Black on white should have high contrast
      const blackWhiteContrast = getContrastRatio('#000000', '#FFFFFF');
      expect(blackWhiteContrast).toBeCloseTo(21, 0);

      // Same colors should have contrast ratio of 1
      const sameColorContrast = getContrastRatio('#FF0000', '#FF0000');
      expect(sameColorContrast).toBeCloseTo(1, 1);

      // Contrast ratio should be symmetric
      const contrast1 = getContrastRatio('#000000', '#FFFFFF');
      const contrast2 = getContrastRatio('#FFFFFF', '#000000');
      expect(contrast1).toBeCloseTo(contrast2, 2);
    });

    it('returns 0 for invalid colors', () => {
      expect(getContrastRatio('invalid', '#FFFFFF')).toBe(0);
      expect(getContrastRatio('#000000', 'invalid')).toBe(0);
    });
  });

  describe('validateColorAccessibility', () => {
    it('validates WCAG AA compliance', () => {
      const result = validateColorAccessibility('#000000', '#FFFFFF');
      expect(result.isValid).toBe(true);
      expect(result.wcagLevel).toBe('AAA');
      expect(result.contrastRatio).toBeGreaterThan(7);
    });

    it('identifies failing combinations', () => {
      const result = validateColorAccessibility('#FFFF00', '#FFFFFF');
      expect(result.isValid).toBe(false);
      expect(result.wcagLevel).toBe('fail');
      expect(result.contrastRatio).toBeLessThan(4.5);
    });

    it('identifies AA level compliance', () => {
      // This combination should pass AA but not AAA
      const result = validateColorAccessibility('#767676', '#FFFFFF');
      expect(result.contrastRatio).toBeGreaterThan(4.5);
      expect(result.contrastRatio).toBeLessThan(7);
      expect(result.isValid).toBe(true);
      expect(result.wcagLevel).toBe('AA');
    });
  });

  describe('generateAccessibleVariations', () => {
    it('generates color variations', () => {
      const variations = generateAccessibleVariations('#3B82F6');
      expect(variations).toHaveLength(18); // 9 lighter + 9 darker variations
      
      // All variations should be valid hex colors
      variations.forEach(color => {
        expect(color).toMatch(/^#[0-9A-F]{6}$/i);
      });
    });

    it('returns empty array for invalid color', () => {
      const variations = generateAccessibleVariations('invalid');
      expect(variations).toEqual([]);
    });
  });

  describe('isLightColor', () => {
    it('identifies light colors correctly', () => {
      expect(isLightColor('#FFFFFF')).toBe(true);
      expect(isLightColor('#FFFF00')).toBe(true);
      expect(isLightColor('#00FFFF')).toBe(true);
    });

    it('identifies dark colors correctly', () => {
      expect(isLightColor('#000000')).toBe(false);
      expect(isLightColor('#FF0000')).toBe(false);
      expect(isLightColor('#0000FF')).toBe(false);
    });

    it('returns false for invalid colors', () => {
      expect(isLightColor('invalid')).toBe(false);
    });
  });

  describe('getSuggestedTextColor', () => {
    it('suggests black text for light backgrounds', () => {
      expect(getSuggestedTextColor('#FFFFFF')).toBe('#000000');
      expect(getSuggestedTextColor('#FFFF00')).toBe('#000000');
    });

    it('suggests white text for dark backgrounds', () => {
      expect(getSuggestedTextColor('#000000')).toBe('#FFFFFF');
      expect(getSuggestedTextColor('#0000FF')).toBe('#FFFFFF');
    });

    it('handles invalid colors gracefully', () => {
      expect(getSuggestedTextColor('invalid')).toBe('#FFFFFF');
    });
  });
});