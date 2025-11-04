import React, { useState, useEffect, useRef } from 'react';
import { brandService, type FontPair } from '../../../services/brandService';
import { useApiService } from '../../../services/apiService';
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
  const { callApi } = useApiService();
  const [isLoading, setIsLoading] = useState(false);
  const [fontPairs, setFontPairs] = useState<FontPair[]>([]);
  const fetchedRef = useRef(false);
  const isMountedRef = useRef(true);

  // Fetch font pairs only once
  useEffect(() => {
    isMountedRef.current = true;

    const fetchFontPairs = async () => {
      // Prevent duplicate fetches
      if (fetchedRef.current) return;

      fetchedRef.current = true;
      setIsLoading(true);

      try {
        const fetchedFontPairs = await brandService.getFontPairs(callApi);
        if (isMountedRef.current) {
          setFontPairs(fetchedFontPairs);
        }
      } catch (error) {
        console.error('Failed to fetch font pairs:', error);
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    };

    fetchFontPairs();

    return () => {
      isMountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    <div className='mx-auto max-w-4xl'>
      <p className='mb-6 text-center text-muted-foreground'>
        Choose a font pair that matches your brand personality
      </p>

      {isLoading ? (
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
          <SkeletonSuggestions count={6} />
        </div>
      ) : (
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
          {fontPairs.map(pair => {
            const isSelected =
              typography.primary === pair.primary &&
              typography.secondary === pair.secondary;

            return (
              <Card
                key={pair.id}
                isSelected={isSelected}
                className='cursor-pointer transition-all hover:shadow-lg'
                onClick={() => handleFontPairSelect(pair)}
              >
                <CardContent className='pt-6'>
                  <p className='mb-4 text-sm font-medium text-muted-foreground'>
                    {pair.name}
                  </p>

                  {/* Live Preview */}
                  <div className='mb-4 space-y-3'>
                    <p
                      className='text-2xl font-bold text-foreground'
                      style={{ fontFamily: pair.primary }}
                    >
                      {businessName || 'Your Business Name'}
                    </p>
                    <p
                      className='text-sm text-muted-foreground'
                      style={{ fontFamily: pair.secondary }}
                    >
                      {tagline || 'Your tagline here'}
                    </p>
                  </div>

                  {/* Font Names */}
                  <div className='space-y-1 border-t border-border pt-4 text-xs text-muted-foreground'>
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
