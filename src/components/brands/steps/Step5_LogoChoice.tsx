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
    <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
      <Card
        isSelected={value === 'upload'}
        className="cursor-pointer hover:shadow-lg transition-all"
        onClick={() => handleSelect('upload')}
      >
        <CardContent className="pt-8 pb-8 text-center">
          <Upload className="w-16 h-16 mx-auto mb-4 text-primary" />
          <h3 className="text-xl font-semibold mb-2">Upload Logo</h3>
          <p className="text-muted-foreground">
            I have my own logo ready to upload
          </p>
        </CardContent>
      </Card>

      <Card
        isSelected={value === 'generate'}
        className="cursor-pointer hover:shadow-lg transition-all"
        onClick={() => handleSelect('generate')}
      >
        <CardContent className="pt-8 pb-8 text-center">
          <Wand2 className="w-16 h-16 mx-auto mb-4 text-primary" />
          <h3 className="text-xl font-semibold mb-2">Generate with AI</h3>
          <p className="text-muted-foreground">
            Let AI create a unique logo for me
          </p>
          <div className="mt-3 inline-flex items-center gap-1 text-xs text-primary">
            <Sparkles className="w-3 h-3" />
            <span>Powered by AI</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { Step5_LogoChoice };
