import React from 'react';
import { Palette, Sparkles } from 'lucide-react';
import { Card, CardContent } from '../../ui/Card';

interface Step7_ColorPaletteChoiceProps {
  value: 'custom' | 'suggested' | '';
  onChange: (choice: 'custom' | 'suggested') => void;
  onNext: () => void;
}

const Step7_ColorPaletteChoice: React.FC<Step7_ColorPaletteChoiceProps> = ({
  value,
  onChange,
  onNext,
}) => {
  const handleSelect = (choice: 'custom' | 'suggested') => {
    onChange(choice);
    // Auto-advance after selection with a small delay for visual feedback
    setTimeout(() => {
      onNext();
    }, 300);
  };

  return (
    <div className='mx-auto grid max-w-3xl gap-6 md:grid-cols-2'>
      <Card
        isSelected={value === 'custom'}
        className='cursor-pointer transition-all hover:shadow-lg'
        onClick={() => handleSelect('custom')}
      >
        <CardContent className='pb-8 pt-8 text-center'>
          <Palette className='mx-auto mb-4 h-16 w-16 text-primary' />
          <h3 className='mb-2 text-xl font-semibold'>I Have My Colors</h3>
          <p className='text-muted-foreground'>
            I'll choose my own brand colors
          </p>
        </CardContent>
      </Card>

      <Card
        isSelected={value === 'suggested'}
        className='cursor-pointer transition-all hover:shadow-lg'
        onClick={() => handleSelect('suggested')}
      >
        <CardContent className='pb-8 pt-8 text-center'>
          <Sparkles className='mx-auto mb-4 h-16 w-16 text-primary' />
          <h3 className='mb-2 text-xl font-semibold'>Suggest Colors</h3>
          <p className='text-muted-foreground'>
            Get AI-powered color palette suggestions
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export { Step7_ColorPaletteChoice };
