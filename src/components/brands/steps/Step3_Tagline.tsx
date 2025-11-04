import React, { useEffect, useState, useRef } from 'react';
import { Lightbulb, Sparkles } from 'lucide-react';
import { Input } from '../../ui/Input';
import { SuggestionChip } from '../SuggestionChip';
import { SkeletonSuggestions } from '../SkeletonSuggestions';
import { brandService } from '../../../services/brandService';
import { useApiService } from '../../../services/apiService';
import { motion } from 'framer-motion';

interface Step3_TaglineProps {
  value: string;
  onChange: (tagline: string) => void;
  niche: string;
  businessName: string;
  error?: string;
}

const Step3_Tagline: React.FC<Step3_TaglineProps> = ({
  value,
  onChange,
  niche,
  businessName,
  error,
}) => {
  const { callApi } = useApiService();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fetchedRef = useRef<string | null>(null);
  const isMountedRef = useRef(true);

  // Fetch suggestions only once per niche+businessName combination
  useEffect(() => {
    isMountedRef.current = true;

    const fetchSuggestions = async () => {
      if (!niche || !businessName) return;

      const cacheKey = `${niche}:${businessName}`;
      // Prevent duplicate fetches for the same combination
      if (fetchedRef.current === cacheKey) return;

      fetchedRef.current = cacheKey;
      setIsLoading(true);

      try {
        const taglines = await brandService.getTaglineSuggestions(
          niche,
          businessName,
          callApi
        );
        if (isMountedRef.current) {
          setSuggestions(taglines);
        }
      } catch (error) {
        console.error('Failed to fetch tagline suggestions:', error);
      } finally {
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    };

    fetchSuggestions();

    return () => {
      isMountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [niche, businessName]);

  // Real-time validation
  const validateTagline = (tagline: string): string => {
    if (!tagline.trim()) {
      return 'Tagline is required';
    }
    if (tagline.length > 200) {
      return 'Tagline must be less than 200 characters';
    }
    return '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
  };

  const validationError = value ? validateTagline(value) : error;

  // Animation variants for staggered appearance
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className='mx-auto max-w-2xl space-y-6'>
      <Input
        label='Tagline'
        value={value}
        onChange={handleChange}
        placeholder='Enter your business tagline'
        error={validationError}
        maxLength={200}
        fullWidth
        aria-required='true'
      />

      <div>
        <div className='mb-3 flex items-center gap-2'>
          <Lightbulb className='h-4 w-4 text-primary' />
          <p className='text-sm font-medium'>AI Suggestions</p>
        </div>

        {isLoading ? (
          <SkeletonSuggestions count={5} />
        ) : suggestions && suggestions.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial='hidden'
            animate='show'
            className='flex flex-wrap gap-3'
          >
            {suggestions.map(suggestion => (
              <motion.div key={suggestion} variants={itemVariants}>
                <SuggestionChip
                  label={suggestion}
                  onClick={() => onChange(suggestion)}
                  selected={value === suggestion}
                  icon={<Sparkles className='h-4 w-4' />}
                  variant='ai'
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <p className='text-sm text-muted-foreground'>
            No suggestions available
          </p>
        )}
      </div>
    </div>
  );
};

export { Step3_Tagline };
