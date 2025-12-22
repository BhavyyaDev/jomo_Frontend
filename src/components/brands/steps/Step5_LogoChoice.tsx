import React from 'react';
import { Upload, Wand2, Sparkles } from 'lucide-react';
import { Card, CardContent } from '../../ui/Card';

interface Step5_LogoChoiceProps {
  value: 'upload' | 'generate' | '';
  onChange: (choice: 'upload' | 'generate') => void;
  onNext: () => void;
}

const Step5_LogoChoice: React.FC<Step5_LogoChoiceProps> = ({
  value,
  onChange,
  onNext,
}) => {
  const handleSelect = (choice: 'upload' | 'generate') => {
    onChange(choice);
    // Auto-advance after selection with a small delay for visual feedback
    setTimeout(() => {
      onNext();
    }, 300);
  };

  return (
    <div className='mx-auto grid max-w-3xl gap-6 md:grid-cols-2'>
      <Card
        isSelected={value === 'upload'}
        className='cursor-pointer transition-all hover:shadow-lg'
        onClick={() => handleSelect('upload')}
      >
        <CardContent className='pb-8 pt-8 text-center'>
          <Upload className='mx-auto mb-4 h-16 w-16 text-primary' />
          <h3 className='mb-2 text-xl font-semibold'>Upload Logo</h3>
          <p className='text-muted-foreground'>
            I have my own logo ready to upload
          </p>
        </CardContent>
      </Card>

      <Card
        isSelected={value === 'generate'}
        className='cursor-pointer transition-all hover:shadow-lg'
        onClick={() => handleSelect('generate')}
      >
        <CardContent className='pb-8 pt-8 text-center'>
          <Wand2 className='mx-auto mb-4 h-16 w-16 text-primary' />
          <h3 className='mb-2 text-xl font-semibold'>Generate with AI</h3>
          <p className='text-muted-foreground'>
            Let AI create a unique logo for me
          </p>
          <div className='mt-3 inline-flex items-center gap-1 text-xs text-primary'>
            <Sparkles className='h-3 w-3' />
            <span>Powered by AI</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { Step5_LogoChoice };
