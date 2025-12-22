import React, { useState, useCallback } from 'react';
import { Check, AlertTriangle } from 'lucide-react';
import { Input } from './Input';
import { Button } from './Button';
import type {
  ColorPaletteFormData,
  ColorAccessibility,
} from '../../types/profile';
import {
  validateColorAccessibility,
  generateAccessibleVariations,
  getSuggestedTextColor,
} from '../../utils/colorUtils';

export interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
  showAccessibilityInfo?: boolean;
  contrastCheckColor?: string;
}

export const ColorPicker: React.FC<ColorPickerProps> = ({
  value,
  onChange,
  label,
  error,
  disabled = false,
  showAccessibilityInfo = false,
  contrastCheckColor = '#FFFFFF',
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [accessibility, setAccessibility] = useState<ColorAccessibility | null>(
    null
  );

  React.useEffect(() => {
    if (showAccessibilityInfo && value && contrastCheckColor) {
      const result = validateColorAccessibility(value, contrastCheckColor);
      setAccessibility(result);
    }
  }, [value, contrastCheckColor, showAccessibilityInfo]);

  const handleColorChange = useCallback(
    (newColor: string) => {
      onChange(newColor);
    },
    [onChange]
  );

  const presetColors = [
    '#3B82F6',
    '#1E40AF',
    '#1E3A8A', // Blues
    '#10B981',
    '#059669',
    '#047857', // Greens
    '#F59E0B',
    '#D97706',
    '#B45309', // Oranges
    '#EF4444',
    '#DC2626',
    '#B91C1C', // Reds
    '#8B5CF6',
    '#7C3AED',
    '#6D28D9', // Purples
    '#06B6D4',
    '#0891B2',
    '#0E7490', // Cyans
  ];

  return (
    <div className='space-y-2'>
      <div className='flex items-center gap-3'>
        <div className='relative'>
          <button
            type='button'
            onClick={() => !disabled && setShowPicker(!showPicker)}
            disabled={disabled}
            className={`h-10 w-12 rounded-md border-2 border-input transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring/50 ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-ring'} `}
            style={{ backgroundColor: value }}
            aria-label={`Color picker for ${label || 'color'}`}
          />

          {showPicker && (
            <div className='absolute left-0 top-12 z-50 min-w-[280px] rounded-lg border border-border bg-background p-4 shadow-lg'>
              <div className='space-y-4'>
                <Input
                  type='text'
                  value={value}
                  onChange={e => handleColorChange(e.target.value)}
                  placeholder='#000000'
                  label='Hex Color'
                  fullWidth
                />

                <div>
                  <p className='mb-2 text-sm font-medium text-foreground'>
                    Preset Colors
                  </p>
                  <div className='grid grid-cols-6 gap-2'>
                    {presetColors.map(color => (
                      <button
                        key={color}
                        type='button'
                        onClick={() => handleColorChange(color)}
                        className={`h-8 w-8 rounded border-2 transition-all ${value === color ? 'scale-110 border-ring' : 'border-border hover:border-ring'} `}
                        style={{ backgroundColor: color }}
                        aria-label={`Select color ${color}`}
                      />
                    ))}
                  </div>
                </div>

                <div className='flex justify-end'>
                  <Button
                    size='sm'
                    variant='outline'
                    onClick={() => setShowPicker(false)}
                  >
                    Done
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        <Input
          type='text'
          value={value}
          onChange={e => handleColorChange(e.target.value)}
          placeholder='#000000'
          label={label}
          error={error}
          disabled={disabled}
          fullWidth
        />
      </div>

      {showAccessibilityInfo && accessibility && (
        <div
          className={`flex items-center gap-2 rounded-md p-2 text-sm ${accessibility.isValid ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'} `}
        >
          {accessibility.isValid ? (
            <Check className='h-4 w-4' />
          ) : (
            <AlertTriangle className='h-4 w-4' />
          )}
          <span>
            Contrast ratio: {accessibility.contrastRatio.toFixed(2)} (
            {accessibility.wcagLevel})
            {!accessibility.isValid &&
              ' - Consider adjusting for better accessibility'}
          </span>
        </div>
      )}
    </div>
  );
};

export interface ColorPaletteSelectorProps {
  value: ColorPaletteFormData;
  onChange: (palette: ColorPaletteFormData) => void;
  errors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };
  disabled?: boolean;
}

export const ColorPaletteSelector: React.FC<ColorPaletteSelectorProps> = ({
  value,
  onChange,
  errors,
  disabled = false,
}) => {
  const handleColorChange = useCallback(
    (colorType: keyof ColorPaletteFormData, color: string) => {
      onChange({
        ...value,
        [colorType]: color,
      });
    },
    [value, onChange]
  );

  const generateSuggestedPalette = useCallback(() => {
    const variations = generateAccessibleVariations(value.primary);
    if (variations.length >= 2) {
      onChange({
        primary: value.primary,
        secondary: variations[1],
        accent: variations[3] || variations[0],
      });
    }
  }, [value.primary, onChange]);

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h3 className='text-lg font-medium text-foreground'>Color Palette</h3>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={generateSuggestedPalette}
          disabled={disabled || !value.primary}
        >
          Generate Suggestions
        </Button>
      </div>

      <div className='grid gap-4 md:grid-cols-3'>
        <ColorPicker
          value={value.primary}
          onChange={color => handleColorChange('primary', color)}
          label='Primary Color'
          error={errors?.primary}
          disabled={disabled}
          showAccessibilityInfo
          contrastCheckColor='#FFFFFF'
        />

        <ColorPicker
          value={value.secondary}
          onChange={color => handleColorChange('secondary', color)}
          label='Secondary Color'
          error={errors?.secondary}
          disabled={disabled}
          showAccessibilityInfo
          contrastCheckColor='#FFFFFF'
        />

        <ColorPicker
          value={value.accent}
          onChange={color => handleColorChange('accent', color)}
          label='Accent Color'
          error={errors?.accent}
          disabled={disabled}
          showAccessibilityInfo
          contrastCheckColor='#FFFFFF'
        />
      </div>

      {/* Color Preview */}
      <div className='rounded-lg border border-border p-4'>
        <h4 className='mb-3 text-sm font-medium text-foreground'>Preview</h4>
        <div className='space-y-3'>
          <div
            className='rounded-md p-4'
            style={{
              backgroundColor: value.primary,
              color: getSuggestedTextColor(value.primary),
            }}
          >
            <p className='font-medium'>Primary Color</p>
            <p className='text-sm opacity-90'>
              This is how text looks on primary background
            </p>
          </div>

          <div
            className='rounded-md p-4'
            style={{
              backgroundColor: value.secondary,
              color: getSuggestedTextColor(value.secondary),
            }}
          >
            <p className='font-medium'>Secondary Color</p>
            <p className='text-sm opacity-90'>
              This is how text looks on secondary background
            </p>
          </div>

          <div
            className='rounded-md p-4'
            style={{
              backgroundColor: value.accent,
              color: getSuggestedTextColor(value.accent),
            }}
          >
            <p className='font-medium'>Accent Color</p>
            <p className='text-sm opacity-90'>
              This is how text looks on accent background
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
