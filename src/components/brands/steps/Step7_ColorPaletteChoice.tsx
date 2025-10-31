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
    <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
      <Card
        isSelected={value === 'custom'}
        className="cursor-pointer hover:shadow-lg transition-all"
        onClick={() => handleSelect('custom')}
      >
        <CardContent className="pt-8 pb-8 text-center">
          <Palette className="w-16 h-16 mx-auto mb-4 text-primary" />
          <h3 className="text-xl font-semibold mb-2">I Have My Colors</h3>
          <p className="text-muted-foreground">
            I'll choose my own brand colors
          </p>
        </CardContent>
      </Card>

      <Card
        isSelected={value === 'suggested'}
        className="cursor-pointer hover:shadow-lg transition-all"
        onClick={() => handleSelect('suggested')}
      >
        <CardContent className="pt-8 pb-8 text-center">
          <Sparkles className="w-16 h-16 mx-auto mb-4 text-primary" />
          <h3 className="text-xl font-semibold mb-2">Suggest Colors</h3>
          <p className="text-muted-foreground">
            Get AI-powered color palette suggestions
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export { Step7_ColorPaletteChoice };
