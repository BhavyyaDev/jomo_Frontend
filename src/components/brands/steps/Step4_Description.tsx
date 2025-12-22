import React from 'react';
import { Textarea } from '../../ui/Textarea';
import { cn } from '../../../lib/utils';

interface Step4_DescriptionProps {
  value: string;
  onChange: (description: string) => void;
  error?: string;
}

const Step4_Description: React.FC<Step4_DescriptionProps> = ({
  value,
  onChange,
  error,
}) => {
  // Real-time validation
  const validateDescription = (desc: string): string => {
    if (!desc.trim()) {
      return 'Description is required';
    }
    if (desc.length > 1000) {
      return 'Description must be less than 1000 characters';
    }
    return '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
  };

  const validationError = value ? validateDescription(value) : error;
  const charCount = value.length;
  const isApproachingLimit = charCount > 900;

  return (
    <div className='mx-auto max-w-2xl space-y-4'>
      <Textarea
        label='Business Description'
        value={value}
        onChange={handleChange}
        placeholder='Describe your business, products, and services...'
        error={validationError}
        rows={6}
        maxLength={1000}
        fullWidth
        aria-required='true'
      />

      <div className='flex items-start justify-between gap-4 text-sm'>
        <p className='flex-1 text-muted-foreground'>
          Tell us about your business, what you offer, and what makes you
          unique.
        </p>
        <p
          className={cn(
            'flex-shrink-0 font-medium',
            isApproachingLimit && 'text-destructive',
            !isApproachingLimit && 'text-muted-foreground'
          )}
          aria-live='polite'
          aria-label={`Character count: ${charCount} of 1000`}
        >
          {charCount} / 1000
        </p>
      </div>
    </div>
  );
};

export { Step4_Description };
