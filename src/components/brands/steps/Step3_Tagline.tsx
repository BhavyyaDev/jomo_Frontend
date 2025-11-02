import React, { useEffect, useState } from 'react';
import { Lightbulb, Sparkles } from 'lucide-react';
import { Input } from '../../ui/Input';
import { SuggestionChip } from '../SuggestionChip';
import { SkeletonSuggestions } from '../SkeletonSuggestions';
import { brandService } from '../../../services/brandService';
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
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch suggestions on mount
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!niche || !businessName) return;

      setIsLoading(true);
      try {
        const taglines = await brandService.getTaglineSuggestions(niche, businessName);
        setSuggestions(taglines);
      } catch (error) {
        console.error('Failed to fetch tagline suggestions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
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
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <Input
        label="Tagline"
        value={value}
        onChange={handleChange}
        placeholder="Enter your business tagline"
        error={validationError}
        maxLength={200}
        fullWidth
        aria-required="true"
      />

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-4 h-4 text-primary" />
          <p className="text-sm font-medium">AI Suggestions</p>
        </div>

        {isLoading ? (
          <SkeletonSuggestions count={5} />
        ) : suggestions && suggestions.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="flex flex-wrap gap-3"
          >
            {suggestions.map((suggestion) => (
              <motion.div key={suggestion} variants={itemVariants}>
                <SuggestionChip
                  label={suggestion}
                  onClick={() => onChange(suggestion)}
                  selected={value === suggestion}
                  icon={<Sparkles className="w-4 h-4" />}
                  variant="ai"
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <p className="text-sm text-muted-foreground">No suggestions available</p>
        )}
      </div>
    </div>
  );
};

export { Step3_Tagline };
