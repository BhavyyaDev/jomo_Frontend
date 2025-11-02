import React, { useEffect, useState } from 'react';
import { Lightbulb, Sparkles } from 'lucide-react';
import { Input } from '../../ui/Input';
import { SuggestionChip } from '../SuggestionChip';
import { SkeletonSuggestions } from '../SkeletonSuggestions';
import { brandService } from '../../../services/brandService';
import { motion } from 'framer-motion';

interface Step2_BusinessNameProps {
  value: string;
  onChange: (name: string) => void;
  niche: string;
  error?: string;
}

const Step2_BusinessName: React.FC<Step2_BusinessNameProps> = ({
  value,
  onChange,
  niche,
  error,
}) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch suggestions on mount
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!niche) return;

      setIsLoading(true);
      try {
        const names = await brandService.getBusinessNameSuggestions(niche);
        setSuggestions(names);
      } catch (error) {
        console.error('Failed to fetch business name suggestions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSuggestions();
  }, [niche]);

  // Real-time validation
  const validateName = (name: string): string => {
    if (!name.trim()) {
      return 'Business name is required';
    }
    if (name.length > 100) {
      return 'Business name must be less than 100 characters';
    }
    return '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
  };

  const validationError = value ? validateName(value) : error;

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
        label="Business Name"
        value={value}
        onChange={handleChange}
        placeholder="Enter your business name"
        error={validationError}
        maxLength={100}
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

export { Step2_BusinessName };
