import React, { useState, useEffect } from 'react';
import { brandService, type ColorPalette } from '../../../services/brandService';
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
  onChange: (colorPalette: { primary: string; secondary: string; accent: string }) => void;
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
  // Custom mode state
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [selectedColorType, setSelectedColorType] = useState<'primary' | 'secondary' | 'accent'>('primary');

  // Suggested mode state
  const [isLoading, setIsLoading] = useState(false);
  const [palettes, setPalettes] = useState<ColorPalette[]>([]);
  const [selectedPaletteId, setSelectedPaletteId] = useState<string>('');

  // Fetch color palettes for suggested mode
  useEffect(() => {
    if (colorPaletteChoice === 'suggested') {
      const fetchPalettes = async () => {
        setIsLoading(true);
        try {
          const fetchedPalettes = await brandService.getColorPalettes(niche);
          setPalettes(fetchedPalettes);
        } catch (error) {
          console.error('Failed to fetch color palettes:', error);
        } finally {
          setIsLoading(false);
        }
      };

      fetchPalettes();
    }
  }, [colorPaletteChoice, niche]);

  const openColorPicker = (colorType: 'primary' | 'secondary' | 'accent') => {
    setSelectedColorType(colorType);
    setColorPickerOpen(true);
  };

  const handleColorChange = (colorType: 'primary' | 'secondary' | 'accent', color: string) => {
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
        <div className="space-y-6 max-w-2xl mx-auto">
          {/* Color Inputs */}
          {(['primary', 'secondary', 'accent'] as const).map((colorType) => (
            <div key={colorType} className="space-y-3">
              <label className="text-sm font-medium capitalize block">
                {colorType} Color
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => openColorPicker(colorType)}
                  className="w-20 h-20 rounded-lg border-2 border-border hover:scale-105 transition-transform flex-shrink-0"
                  style={{ backgroundColor: colorPalette[colorType] }}
                  aria-label={`Open color picker for ${colorType} color`}
                />
                <div className="flex-1">
                  <Input
                    value={colorPalette[colorType]}
                    onChange={(e) => handleColorChange(colorType, e.target.value)}
                    placeholder="#000000"
                    error={errors[colorType]}
                    fullWidth
                    aria-invalid={!!errors[colorType]}
                  />
                </div>
              </div>
            </div>
          ))}

          {/* Live Preview */}
          <Card className="mt-8">
            <CardContent className="pt-6">
              <p className="text-sm font-medium mb-4">Preview</p>
              <div className="space-y-3">
                <div
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: colorPalette.primary }}
                >
                  <p className="text-white font-bold text-xl">
                    {businessName || 'Your Business Name'}
                  </p>
                  <p className="text-white/90">
                    {tagline || 'Your tagline here'}
                  </p>
                </div>
                <div className="flex gap-3">
                  <div
                    className="flex-1 h-16 rounded-lg"
                    style={{ backgroundColor: colorPalette.secondary }}
                  />
                  <div
                    className="flex-1 h-16 rounded-lg"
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
          onChange={(color) => handleColorChange(selectedColorType, color)}
          label={`${selectedColorType} Color`}
          previewText={businessName || 'Your Business'}
        />
      </>
    );
  }

  // Render suggested palettes mode
  if (colorPaletteChoice === 'suggested') {
    return (
      <div className="max-w-4xl mx-auto">
        <p className="text-center text-muted-foreground mb-6">
          Choose a color palette that matches your brand
        </p>

        {isLoading ? (
          <SkeletonSuggestions count={6} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {palettes.map((palette) => (
              <Card
                key={palette.id}
                isSelected={selectedPaletteId === palette.id}
                className="cursor-pointer hover:shadow-lg transition-all"
                onClick={() => handlePaletteSelect(palette)}
              >
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {/* Palette Name */}
                    <h3 className="text-lg font-semibold text-center">
                      {palette.name}
                    </h3>

                    {/* Color Swatches */}
                    <div className="flex gap-2">
                      <div
                        className="flex-1 h-20 rounded-lg"
                        style={{ backgroundColor: palette.colors.primary }}
                        title={palette.colors.primary}
                      />
                      <div
                        className="flex-1 h-20 rounded-lg"
                        style={{ backgroundColor: palette.colors.secondary }}
                        title={palette.colors.secondary}
                      />
                      <div
                        className="flex-1 h-20 rounded-lg"
                        style={{ backgroundColor: palette.colors.accent }}
                        title={palette.colors.accent}
                      />
                    </div>

                    {/* Hex Codes */}
                    <div className="grid grid-cols-3 gap-2 text-xs text-center text-muted-foreground">
                      <div>
                        <p className="font-medium">Primary</p>
                        <p>{palette.colors.primary}</p>
                      </div>
                      <div>
                        <p className="font-medium">Secondary</p>
                        <p>{palette.colors.secondary}</p>
                      </div>
                      <div>
                        <p className="font-medium">Accent</p>
                        <p>{palette.colors.accent}</p>
                      </div>
                    </div>

                    {/* Preview with business name */}
                    <div
                      className="p-3 rounded-lg text-center"
                      style={{ backgroundColor: palette.colors.primary }}
                    >
                      <p className="text-white font-bold text-sm">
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
    <div className="text-center text-muted-foreground">
      <p>Please select a color palette option</p>
    </div>
  );
};

export { Step8_ColorPalette };
