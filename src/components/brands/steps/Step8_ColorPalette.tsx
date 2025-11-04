import React, { useState, useEffect, useRef } from 'react';
import {
  brandService,
  type ColorPalette,
} from '../../../services/brandService';
import { useApiService } from '../../../services/apiService';
import { ColorPickerModal } from '../ColorPickerModal';
import { SkeletonSuggestions } from '../SkeletonSuggestions';
import { Input } from '../../ui/Input';
import { Card, CardContent } from '../../ui/Card';

interface Step8_ColorPaletteProps {
  colorPaletteChoice: 'custom' | 'suggested' | '';
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
  };
  onChange: (colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
  }) => void;
  businessName: string;
  tagline: string;
  niche: string;
  errors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };
}

const Step8_ColorPalette: React.FC<Step8_ColorPaletteProps> = ({
  colorPaletteChoice,
  colorPalette,
  onChange,
  businessName,
  tagline,
  niche,
  errors = {},
}) => {
  const { callApi } = useApiService();
  // Custom mode state
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [selectedColorType, setSelectedColorType] = useState<
    'primary' | 'secondary' | 'accent'
  >('primary');

  // Suggested mode state
  const [isLoading, setIsLoading] = useState(false);
  const [palettes, setPalettes] = useState<ColorPalette[]>([]);
  const [selectedPaletteId, setSelectedPaletteId] = useState<string>('');
  const fetchedRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);

  // Fetch color palettes for suggested mode
  useEffect(() => {
    isMountedRef.current = true;

    if (colorPaletteChoice === 'suggested') {
      const fetchPalettes = async () => {
        // Prevent duplicate fetches for the same niche
        if (fetchedRef.current === niche) return;

        fetchedRef.current = niche;
        setIsLoading(true);

        try {
          const fetchedPalettes = await brandService.getColorPalettes(
            niche,
            callApi
          );
          if (isMountedRef.current) {
            setPalettes(fetchedPalettes);
          }
        } catch (error) {
          console.error('Failed to fetch color palettes:', error);
        } finally {
          if (isMountedRef.current) {
            setIsLoading(false);
          }
        }
      };

      fetchPalettes();
    }

    return () => {
      isMountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorPaletteChoice, niche]);

  const openColorPicker = (colorType: 'primary' | 'secondary' | 'accent') => {
    setSelectedColorType(colorType);
    setColorPickerOpen(true);
  };

  const handleColorChange = (
    colorType: 'primary' | 'secondary' | 'accent',
    color: string
  ) => {
    onChange({
      ...colorPalette,
      [colorType]: color,
    });
  };

  const handlePaletteSelect = (palette: ColorPalette) => {
    setSelectedPaletteId(palette.id);
    onChange(palette.colors);
  };

  // Render custom color picker mode
  if (colorPaletteChoice === 'custom') {
    return (
      <>
        <div className='mx-auto max-w-2xl space-y-6'>
          {/* Color Inputs */}
          {(['primary', 'secondary', 'accent'] as const).map(colorType => (
            <div key={colorType} className='space-y-3'>
              <label className='block text-sm font-medium capitalize'>
                {colorType} Color
              </label>
              <div className='flex items-center gap-4'>
                <button
                  type='button'
                  onClick={() => openColorPicker(colorType)}
                  className='group relative h-20 w-20 flex-shrink-0 cursor-pointer rounded-lg border-2 border-border transition-transform hover:scale-105 active:scale-95'
                  style={{ backgroundColor: colorPalette[colorType] }}
                  aria-label={`Open color picker for ${colorType} color`}
                >
                  {/* Always visible edit icon on mobile, hover on desktop */}
                  <div className='absolute inset-0 flex items-center justify-center rounded-lg bg-black/10 transition-colors sm:bg-black/0 sm:group-hover:bg-black/20'>
                    <svg
                      className='h-6 w-6 text-white opacity-60 transition-opacity sm:opacity-0 sm:group-hover:opacity-100'
                      fill='none'
                      stroke='currentColor'
                      viewBox='0 0 24 24'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z'
                      />
                    </svg>
                  </div>
                  {/* Tooltip only on desktop */}
                  <span className='absolute -bottom-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-xs text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 sm:block'>
                    Click to edit
                  </span>
                </button>
                <div className='flex-1'>
                  <Input
                    value={colorPalette[colorType]}
                    onChange={e => handleColorChange(colorType, e.target.value)}
                    placeholder='#000000'
                    error={errors[colorType]}
                    fullWidth
                    aria-invalid={!!errors[colorType]}
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Live Preview */}
          <Card className='mt-8'>
            <CardContent className='pt-6'>
              <p className='mb-4 text-sm font-medium'>Preview</p>
              <div className='space-y-3'>
                <div
                  className='rounded-lg p-4'
                  style={{ backgroundColor: colorPalette.primary }}
                >
                  <p className='text-xl font-bold text-white'>
                    {businessName || 'Your Business Name'}
                  </p>
                  <p className='text-white/90'>
                    {tagline || 'Your tagline here'}
                  </p>
                </div>
                <div className='flex gap-3'>
                  <div
                    className='h-16 flex-1 rounded-lg'
                    style={{ backgroundColor: colorPalette.secondary }}
                  />
                  <div
                    className='h-16 flex-1 rounded-lg'
                    style={{ backgroundColor: colorPalette.accent }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Color Picker Modal */}
        <ColorPickerModal
          isOpen={colorPickerOpen}
          onClose={() => setColorPickerOpen(false)}
          color={colorPalette[selectedColorType]}
          onChange={color => handleColorChange(selectedColorType, color)}
          label={`${selectedColorType} Color`}
          previewText={businessName || 'Your Business'}
        />
      </>
    );
  }

  // Render suggested palettes mode
  if (colorPaletteChoice === 'suggested') {
    return (
      <div className='mx-auto max-w-4xl'>
        <p className='mb-6 text-center text-muted-foreground'>
          Choose a color palette that matches your brand
        </p>

        {isLoading ? (
          <SkeletonSuggestions count={6} />
        ) : (
          <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {palettes.map(palette => (
              <Card
                key={palette.id}
                isSelected={selectedPaletteId === palette.id}
                className='cursor-pointer transition-all hover:shadow-lg'
                onClick={() => handlePaletteSelect(palette)}
              >
                <CardContent className='pt-6'>
                  <div className='space-y-4'>
                    {/* Palette Name */}
                    <h3 className='text-center text-lg font-semibold'>
                      {palette.name}
                    </h3>

                    {/* Color Swatches */}
                    <div className='flex gap-2'>
                      <div
                        className='h-20 flex-1 rounded-lg'
                        style={{ backgroundColor: palette.colors.primary }}
                        title={palette.colors.primary}
                      />
                      <div
                        className='h-20 flex-1 rounded-lg'
                        style={{ backgroundColor: palette.colors.secondary }}
                        title={palette.colors.secondary}
                      />
                      <div
                        className='h-20 flex-1 rounded-lg'
                        style={{ backgroundColor: palette.colors.accent }}
                        title={palette.colors.accent}
                      />
                    </div>

                    {/* Hex Codes */}
                    <div className='grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground'>
                      <div>
                        <p className='font-medium'>Primary</p>
                        <p>{palette.colors.primary}</p>
                      </div>
                      <div>
                        <p className='font-medium'>Secondary</p>
                        <p>{palette.colors.secondary}</p>
                      </div>
                      <div>
                        <p className='font-medium'>Accent</p>
                        <p>{palette.colors.accent}</p>
                      </div>
                    </div>

                    {/* Preview with business name */}
                    <div
                      className='rounded-lg p-3 text-center'
                      style={{ backgroundColor: palette.colors.primary }}
                    >
                      <p className='text-sm font-bold text-white'>
                        {businessName || 'Your Business'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Fallback if no choice is made (shouldn't happen with validation)
  return (
    <div className='text-center text-muted-foreground'>
      <p>Please select a color palette option</p>
    </div>
  );
};

export { Step8_ColorPalette };
