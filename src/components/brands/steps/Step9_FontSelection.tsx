import React, { useState, useEffect } from 'react';
import { brandService, type FontPair } from '../../../services/brandService';
import { SkeletonSuggestions } from '../SkeletonSuggestions';
import { Card, CardContent } from '../../ui/Card';

interface Step9_FontSelectionProps {
  typography: {
    primary: string;
    secondary: string;
  };
  onChange: (typography: { primary: string; secondary: string }) => void;
  businessName: string;
  tagline: string;
}

const Step9_FontSelection: React.FC<Step9_FontSelectionProps> = ({
  typography,
  onChange,
  businessName,
  tagline,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [fontPairs, setFontPairs] = useState<FontPair[]>([]);

  // Fetch font pairs on mount
  useEffect(() => {
    const fetchFontPairs = async () => {
      setIsLoading(true);
      try {
        const fetchedFontPairs = await brandService.getFontPairs();
        setFontPairs(fetchedFontPairs);
      } catch (error) {
        console.error('Failed to fetch font pairs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFontPairs();
  }, []);

  // Load Google Fonts dynamically
  useEffect(() => {
    if (fontPairs.length === 0) return;

    const fonts = fontPairs.map(pair => [pair.primary, pair.secondary]).flat();
    const uniqueFonts = [...new Set(fonts)];

    const link = document.createElement('link');
    link.href = `https://fonts.googleapis.com/css2?${uniqueFonts.map(f => `family=${f.replace(/ /g, '+')}`).join('&')}&display=swap`;
    link.rel = 'stylesheet';
    link.id = 'brand-fonts';
    document.head.appendChild(link);

    return () => {
      const existingLink = document.getElementById('brand-fonts');
      if (existingLink) {
        document.head.removeChild(existingLink);
      }
    };
  }, [fontPairs]);

  const handleFontPairSelect = (pair: FontPair) => {
    onChange({
      primary: pair.primary,
      secondary: pair.secondary,
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <p className="text-center text-muted-foreground mb-6">
        Choose a font pair that matches your brand personality
      </p>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SkeletonSuggestions count={6} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {fontPairs.map((pair) => {
            const isSelected = typography.primary === pair.primary && typography.secondary === pair.secondary;

            return (
              <Card
                key={pair.id}
                isSelected={isSelected}
                className="cursor-pointer hover:shadow-lg transition-all"
                onClick={() => handleFontPairSelect(pair)}
              >
                <CardContent className="pt-6">
                  <p className="text-sm font-medium text-muted-foreground mb-4">
                    {pair.name}
                  </p>

                  {/* Live Preview */}
                  <div className="space-y-3 mb-4">
                    <p
                      className="text-2xl font-bold text-foreground"
                      style={{ fontFamily: pair.primary }}
                    >
                      {businessName || 'Your Business Name'}
                    </p>
                    <p
                      className="text-sm text-muted-foreground"
                      style={{ fontFamily: pair.secondary }}
                    >
                      {tagline || 'Your tagline here'}
                    </p>
                  </div>

                  {/* Font Names */}
                  <div className="pt-4 border-t border-border text-xs text-muted-foreground space-y-1">
                    <p>Heading: {pair.primary}</p>
                    <p>Body: {pair.secondary}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export { Step9_FontSelection };
